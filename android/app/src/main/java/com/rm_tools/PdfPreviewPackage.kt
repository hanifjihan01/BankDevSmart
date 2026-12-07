package com.rm_tools

import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.util.Base64
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager
import java.io.ByteArrayOutputStream
import java.io.File
import kotlin.math.roundToInt

class PdfPreviewPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
    listOf(PdfPreviewModule(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}

class PdfPreviewModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {
  override fun getName() = "BankPdfPreview"

  @ReactMethod
  fun renderPage(uri: String?, pageIndex: Int, promise: Promise) {
    var temporaryFile: File? = null
    try {
      val file = File.createTempFile("bank-preview-", ".pdf", context.cacheDir)
      temporaryFile = file
      val input = if (uri == null) {
        context.assets.open("penghasilan-contoh.pdf")
      } else {
        val selected = Uri.parse(uri)
        require(selected.scheme == "content" || selected.scheme == "file")
        checkNotNull(context.contentResolver.openInputStream(selected))
      }
      input.use { source ->
        file.outputStream().use { target ->
          val buffer = ByteArray(8192)
          var size = 0
          while (true) {
            val read = source.read(buffer)
            if (read == -1) break
            size += read
            require(size <= 10 * 1024 * 1024)
            target.write(buffer, 0, read)
          }
        }
      }

      val descriptor = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
      val renderer = try {
        PdfRenderer(descriptor)
      } catch (error: Exception) {
        descriptor.close()
        throw error
      }
      renderer.use { pdf ->
        pdf.openPage(pageIndex).use { page ->
          val scale = minOf(1000f / page.width, 1400f / page.height)
          val bitmap = Bitmap.createBitmap(
            (page.width * scale).roundToInt().coerceAtLeast(1),
            (page.height * scale).roundToInt().coerceAtLeast(1),
            Bitmap.Config.ARGB_8888,
          )
          try {
            bitmap.eraseColor(Color.WHITE)
            val matrix = Matrix().apply { setScale(scale, scale) }
            page.render(bitmap, null, matrix, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
            val bytes = ByteArrayOutputStream()
            check(bitmap.compress(Bitmap.CompressFormat.PNG, 100, bytes))
            val encoded = Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
            promise.resolve(Arguments.createMap().apply {
              putString("uri", "data:image/png;base64,$encoded")
              putInt("pageCount", pdf.pageCount)
            })
          } finally {
            bitmap.recycle()
          }
        }
      }
    } catch (error: Exception) {
      promise.reject("PDF_PREVIEW_FAILED", "PDF tidak dapat ditampilkan.", error)
    } finally {
      temporaryFile?.delete()
    }
  }
}
