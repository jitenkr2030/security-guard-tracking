import { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import type { Shift } from "@shared/types/shift";
import { formatTimestamp } from "@shared/utils/time";
import { SHIFT_STATUS_COLORS } from "@shared/constants";

interface ScheduleCalendarProps {
  shifts: Shift[];
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Simple monthly calendar view showing shift days.
 * Days with shifts are highlighted with the shift status color.
 */
export default function ScheduleCalendar({ shifts }: ScheduleCalendarProps) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startPad = firstDay.getDay();
  const totalDays = lastDay.getDate();

  // Build a map of day -> shifts
  const shiftMap = useMemo(() => {
    const map = new Map<number, Shift[]>();
    for (const shift of shifts) {
      const d = new Date(shift.startTime);
      if (d.getMonth() === viewMonth && d.getFullYear() === viewYear) {
        const day = d.getDate();
        if (!map.has(day)) map.set(day, []);
        map.get(day)!.push(shift);
      }
    }
    return map;
  }, [shifts, viewMonth, viewYear]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const monthName = new Date(viewYear, viewMonth).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Calendar cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  return (
    <View style={styles.container}>
      {/* Month Navigation */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{monthName}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Day Headers */}
      <View style={styles.dayHeaders}>
        {DAYS.map((day) => (
          <Text key={day} style={styles.dayHeader}>
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (day === null) {
            return <View key={`pad-${i}`} style={styles.cell} />;
          }

          const dayShifts = shiftMap.get(day) || [];
          const hasShift = dayShifts.length > 0;
          const isToday =
            day === today.getDate() &&
            viewMonth === today.getMonth() &&
            viewYear === today.getFullYear();

          const primaryStatus = dayShifts[0]?.status;
          const dotColor = primaryStatus
            ? SHIFT_STATUS_COLORS[primaryStatus]
            : undefined;

          return (
            <View
              key={day}
              style={[
                styles.cell,
                isToday && styles.cellToday,
              ]}
            >
              <Text
                style={[
                  styles.cellText,
                  isToday && styles.cellTextToday,
                ]}
              >
                {day}
              </Text>
              {hasShift && (
                <View style={styles.dotRow}>
                  {dayShifts.slice(0, 3).map((s, j) => (
                    <View
                      key={j}
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            SHIFT_STATUS_COLORS[s.status] || "#7a7570",
                        },
                      ]}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  nav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
  },
  navArrow: {
    color: "#f0ece4",
    fontSize: 22,
    fontWeight: "300",
  },
  monthTitle: {
    color: "#f0ece4",
    fontSize: 16,
    fontWeight: "700",
  },
  dayHeaders: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dayHeader: {
    flex: 1,
    textAlign: "center",
    color: "#555",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 4,
  },
  cellToday: {
    backgroundColor: "#2a2a2a",
    borderRadius: 10,
  },
  cellText: {
    color: "#7a7570",
    fontSize: 13,
    fontWeight: "600",
  },
  cellTextToday: {
    color: "#e8c547",
    fontWeight: "800",
  },
  dotRow: {
    flexDirection: "row",
    gap: 2,
    marginTop: 2,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
