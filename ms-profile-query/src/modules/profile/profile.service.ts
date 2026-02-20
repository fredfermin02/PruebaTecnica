import axios, { AxiosInstance, AxiosError } from "axios";
import { config, logger } from "../../config";
import { AppError, NotFoundError } from "../../shared/errors";

export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  cellphone: string;
  email: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface PaginatedResponse {
  success: boolean;
  data: ProfileData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface SingleResponse {
  success: boolean;
  data: ProfileData;
}

export class ProfileQueryService {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${config.profileManagementUrl}/api/v1/profiles`,
      timeout: 5000,
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": config.apiKeys.key,
        "X-API-Secret": config.apiKeys.secret,
      },
    });

    this.client.interceptors.request.use((reqConfig) => {
      logger.debug("Outgoing request to MS2", {
        method: reqConfig.method?.toUpperCase(),
        url: reqConfig.url,
      });
      return reqConfig;
    });
  }

  async getProfile(token: string): Promise<ProfileData> {
    try {
      const response = await this.client.get<SingleResponse>("", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data.data;
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }

  async listProfiles(
    token: string,
    page = 1,
    limit = 10,
    search?: string,
  ): Promise<PaginatedResponse> {
    try {
      const params: Record<string, string | number> = { page, limit };
      if (search) params.search = search;

      const response = await this.client.get<PaginatedResponse>("/", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      return response.data;
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }

  private handleAxiosError(error: unknown, resourceId?: string): AppError {
    if (error instanceof AxiosError) {
      const status = error.response?.status ?? 500;
      const message =
        error.response?.data?.message ??
        "Profile Management service unavailable";

      logger.error("MS2 request failed", {
        status,
        message,
        url: error.config?.url,
      });

      if (status === 404 && resourceId) {
        return new NotFoundError("Profile", resourceId);
      }

      return new AppError(message, status);
    }
    return new AppError(
      "Unexpected error communicating with Profile Management service",
      500,
    );
  }
}

export const profileQueryService = new ProfileQueryService();
