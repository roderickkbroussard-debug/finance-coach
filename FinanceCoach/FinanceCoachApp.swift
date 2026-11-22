import SwiftUI
import SwiftData

@main
struct FinanceCoachApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
        }
        .modelContainer(for: [UserProfile.self, FinanceGoal.self, MoneyHabit.self])
    }
}
