import Foundation

enum CoreValue: String, CaseIterable, Identifiable {
    case security = "Security"
    case freedom = "Freedom"
    case generosity = "Generosity"
    case growth = "Growth"

    var id: String { rawValue }

    var blurb: String {
        switch self {
        case .security: return "Peace of mind and protection"
        case .freedom: return "Options and independence"
        case .generosity: return "Give and support others"
        case .growth: return "Build and improve over time"
        }
    }

    var icon: String {
        switch self {
        case .security: return "shield.fill"
        case .freedom: return "bird.fill"
        case .generosity: return "heart.fill"
        case .growth: return "leaf.fill"
        }
    }
}
