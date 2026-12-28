import MapKit
import SwiftUI
import SwimCore

extension Point {
    var coordinate: CLLocationCoordinate2D { .init(latitude: latitude, longitude: longitude) }
}

struct PoolMap: UIViewRepresentable {
    let pins: [SwimMapPin]
    var userPoint: Point? = nil
    let selection: (SwimMapPin) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(selection: selection) }

    func makeUIView(context: Context) -> MKMapView {
        let map = MKMapView()
        map.delegate = context.coordinator
        map.register(MKMarkerAnnotationView.self, forAnnotationViewWithReuseIdentifier: Coordinator.pinID)
        map.register(MKMarkerAnnotationView.self, forAnnotationViewWithReuseIdentifier: Coordinator.clusterID)
        map.pointOfInterestFilter = .excludingAll
        map.showsCompass = true
        return map
    }

    func updateUIView(_ map: MKMapView, context: Context) {
        let coordinator = context.coordinator
        coordinator.selection = selection
        let prior = coordinator.pins
        let byID = Dictionary(uniqueKeysWithValues: pins.map { ($0.id, $0) })
        if prior != byID {
            let obsolete = map.annotations.compactMap { $0 as? PoolAnnotation }.filter { byID[$0.pin.id] != $0.pin }
            let added = pins.filter { prior[$0.id] != $0 }.map(PoolAnnotation.init)
            map.removeAnnotations(obsolete)
            map.addAnnotations(added)
            coordinator.pins = byID
        }
        let framing = SwimMapPin.framing(previous: prior, current: byID, previousUser: coordinator.userPoint, user: userPoint)
        coordinator.userPoint = userPoint
        switch framing {
        case .keep: break
        case let .center(point, meters):
            map.setRegion(MKCoordinateRegion(center: point.coordinate, latitudinalMeters: meters, longitudinalMeters: meters),
                          animated: !prior.isEmpty)
        case .fitPins:
            map.showAnnotations(map.annotations, animated: !prior.isEmpty)
        }
    }

    final class Coordinator: NSObject, MKMapViewDelegate {
        static let pinID = "swim-pool"
        static let clusterID = "swim-pools"
        var pins = [String: SwimMapPin]()
        var userPoint: Point?
        var selection: (SwimMapPin) -> Void

        init(selection: @escaping (SwimMapPin) -> Void) { self.selection = selection }

        func mapView(_ map: MKMapView, viewFor annotation: MKAnnotation) -> MKAnnotationView? {
            if let pool = annotation as? PoolAnnotation {
                let marker = map.dequeueReusableAnnotationView(withIdentifier: Self.pinID, for: annotation) as! MKMarkerAnnotationView
                marker.clusteringIdentifier = Self.clusterID
                marker.markerTintColor = pool.pin.open ? .systemGreen : .systemTeal
                marker.glyphImage = UIImage(systemName: "figure.pool.swim")
                marker.titleVisibility = .adaptive
                return marker
            }
            if let cluster = annotation as? MKClusterAnnotation {
                let marker = map.dequeueReusableAnnotationView(withIdentifier: Self.clusterID, for: cluster) as! MKMarkerAnnotationView
                marker.markerTintColor = .systemTeal
                marker.glyphText = cluster.memberAnnotations.count.formatted()
                marker.titleVisibility = .hidden
                return marker
            }
            return nil
        }

        func mapView(_ map: MKMapView, didSelect view: MKAnnotationView) {
            if let cluster = view.annotation as? MKClusterAnnotation {
                let members = cluster.memberAnnotations.compactMap { ($0 as? PoolAnnotation)?.pin }
                if let first = members.first, SwimMapPin.sharedPoint(members) != nil {
                    selection(first)
                } else {
                    map.showAnnotations(cluster.memberAnnotations, animated: true)
                }
            } else if let annotation = view.annotation as? PoolAnnotation {
                selection(annotation.pin)
            }
        }
    }
}

private final class PoolAnnotation: NSObject, MKAnnotation {
    let pin: SwimMapPin
    var coordinate: CLLocationCoordinate2D { pin.point.coordinate }
    var title: String? { pin.title }
    init(_ pin: SwimMapPin) { self.pin = pin }
}
