import { useState, useEffect } from 'react';
import { profileService } from '../services/profileService';
import type { 
  Profile, 
  ProfileSetting, 
  ProfileInterest,
  UpdateProfileRequest
} from '../services/profileService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Settings, Heart, Briefcase, Tag, X, Plus, Loader2 } from 'lucide-react';

interface ProfilePageProps {
  userId?: string;
}

const ProfilePage = ({ userId }: ProfilePageProps) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<ProfileSetting[]>([]);
  const [interests, setInterests] = useState<ProfileInterest[]>([]);
  const [skills, setSkills] = useState<ProfileInterest[]>([]);
  const [tags, setTags] = useState<ProfileInterest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UpdateProfileRequest>({});
  const [newInterest, setNewInterest] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newTag, setNewTag] = useState('');
  const [createForm, setCreateForm] = useState({ userId: '', handle: '', name: '' });

  useEffect(() => {
    if (userId) {
      loadProfile(userId);
    } else {
      setLoading(false);
    }
  }, [userId]);

  const loadProfile = async (uid: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const profileData = await profileService.getProfileByUserId(uid);
      setProfile(profileData);
      setEditForm({
        handle: profileData.handle,
        name: profileData.name,
        bio: profileData.bio,
        location: profileData.location,
        profilePhotoUrl: profileData.profilePhotoUrl,
        coverPhotoUrl: profileData.coverPhotoUrl,
      });
      
      const [settingsData, interestsData, skillsData, tagsData] = await Promise.all([
        profileService.getSettings(profileData.id),
        profileService.getInterests(profileData.id),
        profileService.getSkills(profileData.id),
        profileService.getTags(profileData.id),
      ]);
      
      setSettings(settingsData);
      setInterests(interestsData);
      setSkills(skillsData);
      setTags(tagsData);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load profile';
      if (errorMessage.includes('404') || errorMessage.includes('not found')) {
        setError('Profile not found. Please create your profile.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    if (!createForm.userId || !createForm.handle || !createForm.name) {
      setError('Please fill in all required fields');
      return;
    }
    
    try {
      const newProfile = await profileService.createProfile({
        userId: createForm.userId,
        handle: createForm.handle,
        name: createForm.name,
      });
      setProfile(newProfile);
      setEditForm({
        handle: newProfile.handle,
        name: newProfile.name,
      });
      setError(null);
      loadProfile(createForm.userId);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create profile';
      setError(errorMessage);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profile) return;
    
    try {
      const updatedProfile = await profileService.updateProfile(profile.id, editForm);
      setProfile(updatedProfile);
      setIsEditing(false);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
      setError(errorMessage);
    }
  };

  const handleAddInterest = async () => {
    if (!profile || !newInterest.trim()) return;
    
    try {
      const interest = await profileService.addInterest(profile.id, { name: newInterest.trim() });
      setInterests([...interests, interest]);
      setNewInterest('');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add interest';
      setError(errorMessage);
    }
  };

  const handleRemoveInterest = async (interestId: string) => {
    if (!profile) return;
    
    try {
      await profileService.removeInterest(profile.id, interestId);
      setInterests(interests.filter(i => i.id !== interestId));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove interest';
      setError(errorMessage);
    }
  };

  const handleAddSkill = async () => {
    if (!profile || !newSkill.trim()) return;
    
    try {
      const skill = await profileService.addSkill(profile.id, { name: newSkill.trim() });
      setSkills([...skills, skill]);
      setNewSkill('');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add skill';
      setError(errorMessage);
    }
  };

  const handleRemoveSkill = async (skillId: string) => {
    if (!profile) return;
    
    try {
      await profileService.removeSkill(profile.id, skillId);
      setSkills(skills.filter(s => s.id !== skillId));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove skill';
      setError(errorMessage);
    }
  };

  const handleAddTag = async () => {
    if (!profile || !newTag.trim()) return;
    
    try {
      const tag = await profileService.addTag(profile.id, { name: newTag.trim() });
      setTags([...tags, tag]);
      setNewTag('');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add tag';
      setError(errorMessage);
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    if (!profile) return;
    
    try {
      await profileService.removeTag(profile.id, tagId);
      setTags(tags.filter(t => t.id !== tagId));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove tag';
      setError(errorMessage);
    }
  };

  const handleUpdateSetting = async (fieldName: string, visibility: 'PUBLIC' | 'FRIENDS' | 'SPECIFIC_LAYERS') => {
    if (!profile) return;
    
    try {
      const updatedSetting = await profileService.updateSetting(profile.id, fieldName, {
        fieldName,
        visibility,
      });
      setSettings(settings.map(s => s.fieldName === fieldName ? updatedSetting : s));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update privacy setting';
      setError(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading profile...</span>
      </div>
    );
  }

  if (!profile && !userId) {
    return (
      <div className="container mx-auto p-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Create Your Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-md">{error}</div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">User ID *</label>
              <Input
                value={createForm.userId}
                onChange={(e) => setCreateForm({ ...createForm, userId: e.target.value })}
                placeholder="Enter your user ID"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Handle *</label>
              <Input
                value={createForm.handle}
                onChange={(e) => setCreateForm({ ...createForm, handle: e.target.value })}
                placeholder="your_handle"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <Input
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                placeholder="Your Name"
              />
            </div>
            <Button onClick={handleCreateProfile} className="w-full">
              Create Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="container mx-auto p-6 max-w-2xl">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => userId && loadProfile(userId)}>
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2">User Profile Service</h1>
      <p className="text-gray-600 mb-6">Manage your profile information, interests, and privacy settings</p>

      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md mb-4">{error}</div>
      )}

      {profile && (
        <>
          <Card className="mb-6">
            <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-lg" />
            <CardContent className="relative pt-0">
              <div className="absolute -top-12 left-6">
                <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center text-3xl font-bold text-gray-400">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="pt-14">
                <h2 className="text-2xl font-bold">{profile.name}</h2>
                <p className="text-gray-500">@{profile.handle}</p>
                {profile.location && <p className="text-gray-500 text-sm mt-1">{profile.location}</p>}
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="profile" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile Info
              </TabsTrigger>
              <TabsTrigger value="interests" className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Interests & Skills
              </TabsTrigger>
              <TabsTrigger value="privacy" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Privacy
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Profile Information</CardTitle>
                  {!isEditing && (
                    <Button variant="outline" onClick={() => setIsEditing(true)}>
                      Edit Profile
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Handle</label>
                        <Input
                          value={editForm.handle || ''}
                          onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Name</label>
                        <Input
                          value={editForm.name || ''}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Bio</label>
                        <textarea
                          className="w-full p-2 border rounded-md"
                          rows={4}
                          value={editForm.bio || ''}
                          onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Location</label>
                        <Input
                          value={editForm.location || ''}
                          onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleUpdateProfile}>Save Changes</Button>
                        <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div><strong>Handle:</strong> @{profile.handle}</div>
                      <div><strong>Name:</strong> {profile.name}</div>
                      <div><strong>Bio:</strong> {profile.bio || 'No bio yet'}</div>
                      <div><strong>Location:</strong> {profile.location || 'Not specified'}</div>
                      <div><strong>Member since:</strong> {new Date(profile.createdAt).toLocaleDateString()}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="interests">
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Heart className="h-4 w-4 text-red-500" />
                      Interests
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 mb-4">
                      <Input
                        placeholder="Add interest..."
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddInterest()}
                      />
                      <Button size="icon" onClick={handleAddInterest}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {interests.map(interest => (
                        <span 
                          key={interest.id} 
                          className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                        >
                          {interest.name}
                          <button onClick={() => handleRemoveInterest(interest.id)} className="hover:text-red-600">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      {interests.length === 0 && <p className="text-gray-500 text-sm">No interests added yet</p>}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Briefcase className="h-4 w-4 text-blue-500" />
                      Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 mb-4">
                      <Input
                        placeholder="Add skill..."
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                      />
                      <Button size="icon" onClick={handleAddSkill}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skills.map(skill => (
                        <span 
                          key={skill.id} 
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                        >
                          {skill.name}
                          <button onClick={() => handleRemoveSkill(skill.id)} className="hover:text-blue-600">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      {skills.length === 0 && <p className="text-gray-500 text-sm">No skills added yet</p>}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Tag className="h-4 w-4 text-green-500" />
                      Tags
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2 mb-4">
                      <Input
                        placeholder="Add tag..."
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                      />
                      <Button size="icon" onClick={handleAddTag}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tags.map(tag => (
                        <span 
                          key={tag.id} 
                          className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                        >
                          #{tag.name}
                          <button onClick={() => handleRemoveTag(tag.id)} className="hover:text-green-600">
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      {tags.length === 0 && <p className="text-gray-500 text-sm">No tags added yet</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="privacy">
              <Card>
                <CardHeader>
                  <CardTitle>Privacy Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">Control who can see different parts of your profile</p>
                  <div className="space-y-4">
                    {settings.map(setting => (
                      <div key={setting.id} className="flex items-center justify-between py-2 border-b">
                        <span className="capitalize">{setting.fieldName.replace(/_/g, ' ')}</span>
                        <Select
                          value={setting.visibility}
                          onValueChange={(value) => handleUpdateSetting(setting.fieldName, value as 'PUBLIC' | 'FRIENDS' | 'SPECIFIC_LAYERS')}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PUBLIC">Public</SelectItem>
                            <SelectItem value="FRIENDS">Friends Only</SelectItem>
                            <SelectItem value="SPECIFIC_LAYERS">Specific Layers</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                    {settings.length === 0 && (
                      <p className="text-gray-500">No privacy settings available</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};

export default ProfilePage;
