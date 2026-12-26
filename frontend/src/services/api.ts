import type {
  RouteRequest,
  RouteResult,
  CompareRequest,
  AlgorithmComparison,
  NetworkInfo,
} from '../types/pathfinder';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {}),
        },
      });

      if (!response.ok) {
        if (response.status === 502 || response.status === 504) {
          throw new Error('Backend server is not running on port 8000. Start it with "python -m uvicorn app.main:app --port 8000" in the backend directory.');
        }
        let errorDetail = 'Request failed';
        try {
          const errData = await response.json();
          errorDetail = errData.detail || errData.message || `HTTP ${response.status}: ${response.statusText}`;
        } catch {
          errorDetail = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorDetail);
      }

      return (await response.json()) as T;
    } catch (err: any) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error(
          'Unable to reach Pathfinder backend server. Please verify the FastAPI service is running on port 8000.'
        );
      }
      throw err;
    }
  }

  async checkHealth(): Promise<{ status: string; service: string; engine?: string; isCpp?: boolean }> {
    return this.request<{ status: string; service: string; engine?: string; isCpp?: boolean }>('/health');
  }

  async getNetworkInfo(): Promise<NetworkInfo> {
    return this.request<NetworkInfo>('/network/info');
  }

  async computeRoute(request: RouteRequest): Promise<RouteResult | AlgorithmComparison> {
    return this.request<RouteResult | AlgorithmComparison>('/route', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async compareAlgorithms(request: CompareRequest): Promise<AlgorithmComparison> {
    return this.request<AlgorithmComparison>('/compare', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
}

export const api = new ApiService();
