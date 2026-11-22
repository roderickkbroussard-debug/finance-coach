import SwiftUI

struct MainTabs: View {
    var body: some View {
        TabView {
            DashboardView()
                .tabItem { Label("Home", systemImage: "house.fill") }
            HabitsView()
                .tabItem { Label("Habits", systemImage: "checkmark.circle.fill") }
            CoachView()
                .tabItem { Label("Coach", systemImage: "bubble.left.and.bubble.right.fill") }
        }
    }
}
