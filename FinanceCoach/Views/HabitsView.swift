import SwiftUI
import SwiftData

struct HabitsView: View {
    @Query private var habits: [MoneyHabit]

    var body: some View {
        NavigationStack {
            List(habits) { habit in
                Button {
                    if habit.completedToday {
                        habit.lastCompleted = nil
                        habit.currentStreak = max(0, habit.currentStreak - 1)
                    } else {
                        habit.lastCompleted = Date()
                        habit.currentStreak += 1
                        habit.longestStreak = max(habit.longestStreak, habit.currentStreak)
                    }
                } label: {
                    HStack {
                        Image(systemName: habit.completedToday ? "checkmark.circle.fill" : "circle")
                            .foregroundStyle(habit.completedToday ? .green : .secondary)
                        VStack(alignment: .leading) {
                            Text(habit.name).foregroundStyle(.primary)
                            Text(habit.cue).font(.caption).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Text("\(habit.currentStreak)").bold()
                    }
                }
            }
            .navigationTitle("Habits")
        }
    }
}
