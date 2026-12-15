import { MockProxy, mock } from "jest-mock-extended";
import { firstValueFrom } from "rxjs";

import { ApiService } from "@bitwarden/common/abstractions/api.service";
import { PlatformUtilsService } from "@bitwarden/common/platform/abstractions/platform-utils.service";
import {
  DefaultTaskSchedulerService,
  TaskSchedulerService,
} from "@bitwarden/common/platform/scheduling";
import { FakeGlobalStateProvider } from "@bitwarden/common/spec";
import { LogService } from "@bitwarden/logging";

import { PHISHING_AUTO_UPDATE } from "../phishing-resources";
import { PhishingDataService } from "./phishing-data.service";
import type { PhishingDataMeta } from "./phishing-data.service";

describe("PhishingDataService with PHISHING_AUTO_UPDATE disabled", () => {
  let service: PhishingDataService;
  let apiService: MockProxy<ApiService>;
  let taskSchedulerService: TaskSchedulerService;
  let logService: MockProxy<LogService>;
  let platformUtilsService: MockProxy<PlatformUtilsService>;
  const fakeGlobalStateProvider: FakeGlobalStateProvider = new FakeGlobalStateProvider();

  beforeEach(() => {
    jest.clearAllMocks();

    apiService = mock<ApiService>();
    logService = mock<LogService>();

    platformUtilsService = mock<PlatformUtilsService>();
    platformUtilsService.getApplicationVersion.mockResolvedValue("1.0.0");

    taskSchedulerService = new DefaultTaskSchedulerService(logService);

    service = new PhishingDataService(
      apiService,
      taskSchedulerService,
      fakeGlobalStateProvider,
      logService,
      platformUtilsService,
    );
  });

  it("should have auto-update disabled by default", () => {
    expect(PHISHING_AUTO_UPDATE).toBe(false);
  });

  it("should not schedule the periodic phishing domain update task", () => {
    const intervalSpy = jest.spyOn(taskSchedulerService, "setInterval");
    new PhishingDataService(
      apiService,
      taskSchedulerService,
      fakeGlobalStateProvider,
      logService,
      platformUtilsService,
    );
    expect(intervalSpy).not.toHaveBeenCalled();
  });

  it("should short-circuit the background update without touching the network", async () => {
    const nativeFetchSpy = jest.spyOn(apiService, "nativeFetch");
    const meta: PhishingDataMeta = {
      checksum: "old-checksum",
      timestamp: 0,
      applicationVersion: "1.0.0",
    };
    const result = await firstValueFrom((service as any)._backgroundUpdate(meta));
    expect(result).toBe(meta);
    expect(nativeFetchSpy).not.toHaveBeenCalled();
  });

  it("should return the previous meta when auto-update is disabled", async () => {
    const nativeFetchSpy = jest.spyOn(apiService, "nativeFetch");
    const result = await firstValueFrom((service as any)._backgroundUpdate(null));
    expect(result).toBe(null);
    expect(nativeFetchSpy).not.toHaveBeenCalled();
  });
});
