import SwiftUI
import SwiftData

struct RootView: View {
    @Query private var profiles: [UserProfile]
    @Environment(\.modelContext) private var context

    var body: some View {
        Group {
            if let profile = profiles.first, profile.hasCompletedOnboarding {
                MainTabs()
            } else {
                OnboardingView()
            }
        }
        .onAppear {
            if profiles.isEmpty {
                context.insert(UserProfile())
            }
        }
    }
}
