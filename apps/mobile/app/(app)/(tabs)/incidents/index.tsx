import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useMyIncidents } from "@/hooks/useMyIncidents";
import { timeAgo, formatTimestamp } from "@shared/utils/time";
import IncidentList from "@/components/incidents/IncidentList";

type FilterStatus = "all" | "open" | "investigating" | "resolved";

export default function IncidentsScreen() {
  const router = useRouter();
  const { incidents, isLoading } = useMyIncidents();
  const [filter, setFilter] = useState<FilterStatus>("all");

  const filtered =
    filter === "all"
      ? incidents
      : incidents.filter((inc) => inc.status === filter);

  const filters: { key: FilterStatus; label: string; count: number }[] = [
    { key: "all", label: "All", count: incidents.length },
    {
      key: "open",
      label: "Open",
      count: incidents.filter((i) => i.status === "open").length,
    },
    {
      key: "investigating",
      label: "Investigating",
      count: incidents.filter((i) => i.status === "investigating").length,
    },
    {
      key: "resolved",
      label: "Resolved",
      count: incidents.filter((i) => i.status === "resolved").length,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Incidents</Text>
        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => router.push("/(app)/(tabs)/incidents/new")}
        >
          <Text style={styles.newBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f.key && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
            <View
              style={[
                styles.filterCount,
                filter === f.key && styles.filterCountActive,
              ]}
            >
              <Text
                style={[
                  styles.filterCountText,
                  filter === f.key && styles.filterCountTextActive,
                ]}
              >
                {f.count}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Incident List */}
      <IncidentList
        incidents={filtered}
        isLoading={isLoading}
        onPress={(incident) =>
          router.push(`/incident/${incident.id}`)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f0ece4",
    letterSpacing: -0.5,
  },
  newBtn: {
    backgroundColor: "#e8c547",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  newBtnText: {
    color: "#0d0d0d",
    fontSize: 14,
    fontWeight: "700",
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  filterChipActive: {
    backgroundColor: "#2a2a2a",
    borderColor: "#e8c547",
  },
  filterText: {
    color: "#7a7570",
    fontSize: 13,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#f0ece4",
  },
  filterCount: {
    backgroundColor: "#2a2a2a",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  filterCountActive: {
    backgroundColor: "#e8c547",
  },
  filterCountText: {
    color: "#7a7570",
    fontSize: 11,
    fontWeight: "700",
  },
  filterCountTextActive: {
    color: "#0d0d0d",
  },
});
