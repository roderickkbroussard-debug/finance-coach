import Foundation
import SwiftData

@Model
class MoneyHabit {
    var name: String
    var cue: String
    var currentStreak: Int
    var longestStreak: Int
    var lastCompleted: Date?
    var isActive: Bool

    var completedToday: Bool {
        guard let last = lastCompleted else { return false }
        return Calendar.current.isDateInToday(last)
    }

    init(name: String, cue: String) {
        self.name = name
        self.cue = cue
        self.currentStreak = 0
        self.longestStreak = 0
        self.lastCompleted = nil
        self.isActive = true
    }
}
