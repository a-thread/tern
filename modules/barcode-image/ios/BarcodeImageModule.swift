import ExpoModulesCore
import Vision

// expo-camera reads only QR codes from a picture on iOS, so retail barcodes need Vision.
public class BarcodeImageModule: Module {
  public func definition() -> ModuleDefinition {
    Name("BarcodeImage")

    AsyncFunction("scan") { (url: URL) -> String? in
      let request = VNDetectBarcodesRequest()
      // UPC-A comes back as EAN-13 with a leading zero, as it does from the camera.
      request.symbologies = [.ean13, .ean8, .upce]
      try VNImageRequestHandler(url: url).perform([request])
      return request.results?.compactMap(\.payloadStringValue).first
    }
  }
}
