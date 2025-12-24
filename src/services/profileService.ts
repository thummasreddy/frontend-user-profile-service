const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export interface Profile {
  id: string;
  userId: string;
  handle: string;
  name: string;
  bio?: string;
  location?: string;
  profilePhotoUrl?: string;
  coverPhotoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileSetting {
  id: string;
  profileId: string;
  fieldName: string;
  visibility: 'PUBLIC' | 'FRIENDS' | 'SPECIFIC_LAYERS';
  allowedLayers?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProfileInterest {
  id: string;
  profileId: string;
  interestType: 'INTEREST' | 'SKILL' | 'TAG';
  name: string;
  category?: string;
  createdAt: string;
}

export interface CreateProfileRequest {
  userId: string;
  handle: string;
  name: string;
  bio?: string;
  location?: string;
  profilePhotoUrl?: string;
  coverPhotoUrl?: string;
}

export interface UpdateProfileRequest {
  handle?: string;
  name?: string;
  bio?: string;
  location?: string;
  profilePhotoUrl?: string;
  coverPhotoUrl?: string;
}

export interface CreateInterestRequest {
  name: string;
  category?: string;
}

export interface UpdateSettingRequest {
  fieldName: string;
  visibility: 'PUBLIC' | 'FRIENDS' | 'SPECIFIC_LAYERS';
  allowedLayers?: string[];
}

export interface ProfileListResponse {
  profiles: Profile[];
  total: number;
  page: number;
  size: number;
}

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || error.error || 'An error occurred');
  }
  return response.json();
};

export const profileService = {
  createProfile: async (data: CreateProfileRequest): Promise<Profile> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Profile>(response);
  },

  getProfileById: async (profileId: string): Promise<Profile> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}`);
    return handleResponse<Profile>(response);
  },

  getProfileByUserId: async (userId: string): Promise<Profile> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/user/${userId}`);
    return handleResponse<Profile>(response);
  },

  getProfileByHandle: async (handle: string): Promise<Profile> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/handle/${handle}`);
    return handleResponse<Profile>(response);
  },

  updateProfile: async (profileId: string, data: UpdateProfileRequest): Promise<Profile> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Profile>(response);
  },

  deleteProfile: async (profileId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete profile');
    }
  },

  searchProfiles: async (query: string, page = 0, size = 20): Promise<ProfileListResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/search?q=${encodeURIComponent(query)}&page=${page}&size=${size}`);
    return handleResponse<ProfileListResponse>(response);
  },

  findByInterest: async (interest: string, page = 0, size = 20): Promise<ProfileListResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/by-interest?interest=${encodeURIComponent(interest)}&page=${page}&size=${size}`);
    return handleResponse<ProfileListResponse>(response);
  },

  findBySkill: async (skill: string, page = 0, size = 20): Promise<ProfileListResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/by-skill?skill=${encodeURIComponent(skill)}&page=${page}&size=${size}`);
    return handleResponse<ProfileListResponse>(response);
  },

  getSettings: async (profileId: string): Promise<ProfileSetting[]> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/settings`);
    return handleResponse<ProfileSetting[]>(response);
  },

  updateSettings: async (profileId: string, settings: UpdateSettingRequest[]): Promise<ProfileSetting[]> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings }),
    });
    return handleResponse<ProfileSetting[]>(response);
  },

  updateSetting: async (profileId: string, fieldName: string, data: UpdateSettingRequest): Promise<ProfileSetting> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/settings/${fieldName}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<ProfileSetting>(response);
  },

  getInterests: async (profileId: string): Promise<ProfileInterest[]> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/interests`);
    return handleResponse<ProfileInterest[]>(response);
  },

  addInterest: async (profileId: string, data: CreateInterestRequest): Promise<ProfileInterest> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/interests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<ProfileInterest>(response);
  },

  removeInterest: async (profileId: string, interestId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/interests/${interestId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to remove interest');
    }
  },

  getSkills: async (profileId: string): Promise<ProfileInterest[]> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/skills`);
    return handleResponse<ProfileInterest[]>(response);
  },

  addSkill: async (profileId: string, data: CreateInterestRequest): Promise<ProfileInterest> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<ProfileInterest>(response);
  },

  removeSkill: async (profileId: string, skillId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/skills/${skillId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to remove skill');
    }
  },

  getTags: async (profileId: string): Promise<ProfileInterest[]> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/tags`);
    return handleResponse<ProfileInterest[]>(response);
  },

  addTag: async (profileId: string, data: CreateInterestRequest): Promise<ProfileInterest> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<ProfileInterest>(response);
  },

  removeTag: async (profileId: string, tagId: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/profiles/${profileId}/tags/${tagId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to remove tag');
    }
  },
};

export default profileService;
