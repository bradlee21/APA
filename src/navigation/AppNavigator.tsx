import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import SetupScreen from "../screens/SetupScreen";
import LiveMatchScreen from "../screens/LiveMatchScreen";
import SummaryScreen from "../screens/SummaryScreen";
import { useFeltTheme } from "../ui/FeltThemeProvider";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { appTheme } = useFeltTheme();
  return (
    <NavigationContainer
      theme={{
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: appTheme.colors.background,
          card: appTheme.colors.background2,
          text: appTheme.colors.text,
          border: appTheme.colors.cardBorder,
          primary: appTheme.colors.primary,
          notification: appTheme.colors.primary,
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: appTheme.colors.background2 },
          headerTintColor: appTheme.colors.text,
          contentStyle: { backgroundColor: appTheme.colors.background },
        }}
      >
        <Stack.Screen name="Setup" component={SetupScreen} options={{ title: "Setup" }} />
        <Stack.Screen name="LiveMatch" component={LiveMatchScreen} options={{ title: "Live Match" }} />
        <Stack.Screen name="Summary" component={SummaryScreen} options={{ title: "Summary" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
