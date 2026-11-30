export type RootStackParamList = {
  GetStarted: undefined;
  SelectLanguage: undefined;
  SignIn: undefined;
  SignUp: undefined;
  ConfirmSignUp: { email: string };
  Home: undefined;

  TasksTab: {
    screen: any;
    params?: any;
  };

  SettingsTab: {
    screen: any;
    params?: any;
  };
};
