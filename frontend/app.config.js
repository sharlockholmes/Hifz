// Keep the test APK and its data separate from the installed Play Store app.
module.exports = ({ config }) => {
  if (process.env.HIFZ_ANDROID_PREVIEW !== "1") return config;
  return {
    ...config,
    name: "Hıfz Deneme",
    scheme: "hafizliksinav-preview",
    plugins: [...(config.plugins ?? []), ["expo-dev-client", { addGeneratedScheme: false }]],
    android: { ...config.android, package: "com.gulstudios.hifz.preview" },
  };
};
