import SwiftUI
import SwiftData

struct CoachView: View {
    @Query private var profiles: [UserProfile]
    @Query private var goals: [FinanceGoal]

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                Text(message)
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.indigo.opacity(0.08))
                    .clipShape(RoundedRectangle(cornerRadius: 16))
                Spacer()
            }
            .padding()
            .navigationTitle("Coach")
        }
    }

    private var message: String {
        let identity = profiles.first?.identityStatement ?? "builds security"
        let action = goals.first?.nextMicroAction ?? "pick one tiny money action and do it"
        return "You are someone who \(identity). Today the only thing that matters is this: \(action)."
    }
}
