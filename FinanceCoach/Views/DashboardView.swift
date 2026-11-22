import SwiftUI
import SwiftData

struct DashboardView: View {
    @Query private var goals: [FinanceGoal]
    @Query private var profiles: [UserProfile]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    if let id = profiles.first?.identityStatement, !id.isEmpty {
                        Text("I am someone who \(id)")
                            .font(.headline)
                            .padding()
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color.indigo.opacity(0.08))
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                    }

                    ForEach(goals) { goal in
                        NavigationLink(destination: GoalDetailView(goal: goal)) {
                            VStack(alignment: .leading, spacing: 10) {
                                HStack {
                                    Text(goal.title).font(.headline)
                                    Spacer()
                                    Text(goal.valuesTag).font(.caption)
                                }
                                ProgressView(value: goal.progress).tint(.indigo)
                                Text(goal.nextMicroAction)
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                            .padding()
                            .background(Color(.secondarySystemGroupedBackground))
                            .clipShape(RoundedRectangle(cornerRadius: 16))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding()
            }
            .navigationTitle("Your Plan")
        }
    }
}
