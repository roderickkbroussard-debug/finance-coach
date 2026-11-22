import SwiftUI
import SwiftData

struct OnboardingView: View {
    @Environment(\.modelContext) private var context
    @Query private var profiles: [UserProfile]
    @State private var step = 0
    @State private var value: CoreValue?
    @State private var identity = ""
    @State private var goalTitle = ""
    @State private var amountText = ""

    var body: some View {
        NavigationStack {
            VStack {
                ProgressView(value: Double(step + 1), total: 3)
                    .tint(.indigo)
                    .padding()

                TabView(selection: $step) {
                    valuesStep.tag(0)
                    identityStep.tag(1)
                    goalStep.tag(2)
                }
                .tabViewStyle(.page(indexDisplayMode: .never))

                Button(step == 2 ? "Start My Journey" : "Continue") {
                    next()
                }
                .font(.headline)
                .frame(maxWidth: .infinity)
                .padding()
                .background(canContinue ? Color.indigo : Color.gray.opacity(0.4))
                .foregroundStyle(.white)
                .clipShape(RoundedRectangle(cornerRadius: 14))
                .disabled(!canContinue)
                .padding()
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle(step == 0 ? "What matters most?" : step == 1 ? "Your identity" : "Your first goal")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var canContinue: Bool {
        switch step {
        case 0: return value != nil
        case 1: return !identity.trimmingCharacters(in: .whitespaces).isEmpty
        default: return !goalTitle.trimmingCharacters(in: .whitespaces).isEmpty
        }
    }

    private var valuesStep: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text("Pick the value that should drive your money decisions.")
                    .foregroundStyle(.secondary)
                    .padding(.horizontal)

                ForEach(CoreValue.allCases) { v in
                    Button {
                        value = v
                    } label: {
                        HStack {
                            Image(systemName: v.icon)
                            VStack(alignment: .leading) {
                                Text(v.rawValue).font(.headline)
                                Text(v.blurb).font(.subheadline)
                            }
                            Spacer()
                        }
                        .padding()
                        .foregroundStyle(value == v ? .white : .primary)
                        .background(value == v ? Color.indigo : Color(.secondarySystemGroupedBackground))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                    .buttonStyle(.plain)
                    .padding(.horizontal)
                }
            }
        }
    }

    private var identityStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("I am someone who…")
                .font(.title3.bold())
            TextField("protects my future", text: $identity, axis: .vertical)
                .lineLimit(3...5)
                .padding()
                .background(Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 14))
            Spacer()
        }
        .padding()
    }

    private var goalStep: some View {
        VStack(alignment: .leading, spacing: 16) {
            TextField("Goal name, e.g. Move-out fund", text: $goalTitle)
                .padding()
                .background(Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 12))
            TextField("Target amount (optional)", text: $amountText)
                .keyboardType(.decimalPad)
                .padding()
                .background(Color(.secondarySystemGroupedBackground))
                .clipShape(RoundedRectangle(cornerRadius: 12))
            Spacer()
        }
        .padding()
    }

    private func next() {
        if step < 2 {
            step += 1
            return
        }
        guard let profile = profiles.first, let value else { return }
        profile.selectedValue = value.rawValue
        profile.identityStatement = identity
        profile.hasCompletedOnboarding = true
        let amount = Decimal(string: amountText)
        context.insert(
            FinanceGoal(
                title: goalTitle,
                targetAmount: amount,
                valuesTag: value.rawValue,
                identity: identity
            )
        )
        context.insert(MoneyHabit(name: "Check my next money action", cue: "After I wake up"))
    }
}
