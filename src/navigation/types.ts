import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  ResetPassword: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  SessionDetails: {
    sessionId: number;
  };
  BookSession: {
    sessionId: number;
  };
};