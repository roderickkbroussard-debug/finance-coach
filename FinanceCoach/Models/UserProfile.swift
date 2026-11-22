import Foundation
import SwiftData

@Model
class UserProfile {
    var selectedValue: String
    var identityStatement: String
    var hasCompletedOnboarding: Bool

    init() {
        selectedValue = ""
        identityStatement = ""
        hasCompletedOnboarding = false
    }
}
