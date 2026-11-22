import Foundation
import SwiftData

@Model
class FinanceGoal {
    var title: String
    var targetAmount: Decimal?
    var currentAmount: Decimal
    var targetDate: Date
    var valuesTag: String
    var statusRaw: String
    var streakDays: Int
    var nextMicroAction: String
    var implementationIntention: String
    var ownerIdentityStatement: String

    var status: GoalStatus {
        get { GoalStatus(rawValue: statusRaw) ?? .active }
        set { statusRaw = newValue.rawValue }
    }

    var progress: Double {
        guard let target = targetAmount, target > 0 else { return 0 }
        let c = NSDecimalNumber(decimal: currentAmount).doubleValue
        let t = NSDecimalNumber(decimal: target).doubleValue
        return min(1, max(0, c / t))
    }

    init(title: String, targetAmount: Decimal?, valuesTag: String, identity: String) {
        self.title = title
        self.targetAmount = targetAmount
        self.currentAmount = 0
        self.targetDate = Calendar.current.date(byAdding: .day, value: 90, to: Date()) ?? Date()
        self.valuesTag = valuesTag
        self.statusRaw = GoalStatus.active.rawValue
        self.streakDays = 0
        self.nextMicroAction = "Open the app tomorrow and review this goal"
        self.implementationIntention = "If it is morning, then I open FinanceCoach and check my next action"
        self.ownerIdentityStatement = identity
    }
}
