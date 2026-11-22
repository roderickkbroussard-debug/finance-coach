import SwiftUI
import SwiftData

struct GoalDetailView: View {
    @Bindable var goal: FinanceGoal
    @State private var addAmount = ""

    var body: some View {
        Form {
            Section("Progress") {
                ProgressView(value: goal.progress)
                if let target = goal.targetAmount {
                    Text("\(goal.currentAmount as NSDecimalNumber) / \(target as NSDecimalNumber)")
                }
            }
            Section("Add money") {
                TextField("Amount", text: $addAmount)
                    .keyboardType(.decimalPad)
                Button("Add to goal") {
                    if let v = Decimal(string: addAmount) {
                        goal.currentAmount += v
                        addAmount = ""
                    }
                }
            }
            Section("Next action") {
                TextField("Next tiny action", text: $goal.nextMicroAction, axis: .vertical)
                TextField("If-then plan", text: $goal.implementationIntention, axis: .vertical)
            }
        }
        .navigationTitle(goal.title)
    }
}
