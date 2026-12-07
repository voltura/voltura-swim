// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "VolturaSwim",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "SwimCore", targets: ["SwimCore"])],
    targets: [
        .target(name: "SwimCore", path: "Sources/SwimCore"),
        .testTarget(name: "SwimCoreTests", dependencies: ["SwimCore"], path: "Tests/SwimCoreTests")
    ]
)
