import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>

      <Tabs.Screen
        name="index"
        options={{
          title: "Accueil",
        }}
      />

      <Tabs.Screen
        name="alerts"
        options={{
          title: "Alertes",
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profil",
        }}
      />

      <Tabs.Screen
        name="reports"
        options={{
          title: "Rapports",
        }}
      />

      <Tabs.Screen
        name="add-patient"
        options={{
          title: "Patient",
        }}
      />

    </Tabs>
  );
}