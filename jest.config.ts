import { defineConfig } from "jest-config";

export default defineConfig({
  testEnvironment: "jsdom",
  preset: "ts-jest",
  testMatch: ["**/__tests__/**/*.test.ts"],
});
