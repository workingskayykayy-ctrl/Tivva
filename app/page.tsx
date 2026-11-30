"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../lib/supabase";
import {
  Search, Home, Compass, PlusSquare, UserRound, Heart, MessageCircle, Bell,
  Share2, Bookmark, Play, Volume2, VolumeX, Menu, X, Sparkles,
  ChevronDown, ShieldCheck, Video, Upload, Film, ExternalLink
} from "lucide-react";

type TivvaClip = {
  id: number | string;
  creator: string;
  name: string;
  caption: string;
  tags: string;
  likes: string;
  comments: string;
  color: string;
  initials: string;
  sound: string;
  videoUrl?: string;
  uploadedBy?: string;
  sourceUrl?: string;
  sourceCredit?: string;
  license?: string;
  licenseUrl?: string;
  category?: string;
};

const clips: TivvaClip[] = [
  {
    id: 1,
    creator: "maya.creates",
    name: "Maya Johnson",
    caption: "Little moments, big memories. Where are you watching from? 🌍",
    tags: "#Tivva #DailyMoments #ForYou",
    likes: "24.8K",
    comments: "1,204",
    color: "sunset",
    initials: "MJ",
    sound: "Original sound · Maya"
  },
  {
    id: 2,
    creator: "thefoodroute",
    name: "The Food Route",
    caption: "A quick taste of the street food scene. What should we try next? 🍜",
    tags: "#FoodTok #Explore #Tivva",
    likes: "18.2K",
    comments: "846",
    color: "berry",
    initials: "FR",
    sound: "City nights · The Food Route"
  },
  {
    id: 3,
    creator: "kai.travels",
    name: "Kai Travels",
    caption: "POV: you finally take that trip you kept postponing ✈️",
    tags: "#Travel #NewPlaces #Tivva",
    likes: "42.1K",
    comments: "2,031",
    color: "ocean",
    initials: "KT",
    sound: "Golden hour · Kai"
  }
];

function getTrendCategoryLabel(title: string, description: string) {
  const text = `${title} ${description}`.toLowerCase();
  if (/dance|challenge|comedy|funny|prank/.test(text)) return "Entertainment";
  if (/food|cook|recipe|taste/.test(text)) return "Food";
  if (/travel|trip|destination|place/.test(text)) return "Travel";
  if (/music|song|sing|sound/.test(text)) return "Music";
  if (/fashion|style|outfit|beauty/.test(text)) return "Fashion";
  return "Community";
}

function getTrendSourceLabel(sourceUrl: string) {
  try {
    const host = new URL(sourceUrl).hostname.replace(/^www\\./, "").toLowerCase();
    if (host.includes("tiktok.com")) return "TikTok";
    if (host.includes("youtube.com") || host.includes("youtu.be")) return "YouTube";
    if (host.includes("instagram.com")) return "Instagram";
    if (host.includes("facebook.com") || host.includes("fb.watch")) return "Facebook";
    return host;
  } catch {
    return "Original source";
  }
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("For You");
  const [searchQuery, setSearchQuery] = useState("");
  const [liked, setLiked] = useState<(number | string)[]>([]);
  const [saved, setSaved] = useState<(number | string)[]>([]);
  const [engagementHydrated, setEngagementHydrated] = useState(false);
  const [following, setFollowing] = useState<string[]>([]);
  const [followsHydrated, setFollowsHydrated] = useState(false);
  const [muted, setMuted] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showLocationSetup, setShowLocationSetup] = useState(false);
  const [locationChoice, setLocationChoice] = useState<"gps" | "manual" | "">("");
  const [locationCountry, setLocationCountry] = useState("");
  const [locationCity, setLocationCity] = useState("");
  const [locationCoordinates, setLocationCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationMessage, setLocationMessage] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [phoneStep, setPhoneStep] = useState<"details" | "code">("details");
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [viewedCreator, setViewedCreator] = useState<TivvaClip | null>(null);
  const [profileEmail, setProfileEmail] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileUsername, setProfileUsername] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoCaption, setVideoCaption] = useState("");
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoMessage, setVideoMessage] = useState("");
  const [uploadedClips, setUploadedClips] = useState<TivvaClip[]>([]);
  const [discoveryClips, setDiscoveryClips] = useState<TivvaClip[]>([]);
  const [discoveryMessage, setDiscoveryMessage] = useState("");
  const [commentsClip, setCommentsClip] = useState<TivvaClip | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsList, setCommentsList] = useState<{id:string; comment:string; created_at:string; user_id:string}[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentMessage, setCommentMessage] = useState("");
  const [commentSending, setCommentSending] = useState(false);
  const [engagementMessage, setEngagementMessage] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<{id:string; actor_name:string; type:string; message:string; video_id:string|null; created_at:string; read_at:string|null}[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [trendCategory, setTrendCategory] = useState("All");
  const [showTrendSubmit, setShowTrendSubmit] = useState(false);
  const [trendSubmissionType, setTrendSubmissionType] = useState<"link_suggestion" | "licensed_content">("link_suggestion");
  const [trendTitle, setTrendTitle] = useState("");
  const [trendSourceUrl, setTrendSourceUrl] = useState("");
  const [trendDescription, setTrendDescription] = useState("");
  const [trendPermission, setTrendPermission] = useState(false);
  const [trendSubmitting, setTrendSubmitting] = useState(false);
  const [trendSubmitMessage, setTrendSubmitMessage] = useState("");
  const [approvedTrends, setApprovedTrends] = useState<{id:string;title:string;source_url:string;description:string;created_at:string}[]>([]);
  const [approvedTrendsLoading, setApprovedTrendsLoading] = useState(false);
  const [approvedTrendsMessage, setApprovedTrendsMessage] = useState("");
  const [trendPlayer, setTrendPlayer] = useState<{id:string;url:string;provider:string}|null>(null);
  const [trendPlayerLoading, setTrendPlayerLoading] = useState<string|null>(null);
  const [trendPlayerError, setTrendPlayerError] = useState<{id:string;message:string}|null>(null);

  async function playApprovedTrend(trend: {id:string;source_url:string}) {
    setTrendPlayerError(null);
    setTrendPlayerLoading(trend.id);
    setTrendPlayer(null);
    try {
      const response = await fetch("/api/trends/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trend.source_url })
      });
      const result = await response.json();
      if (!response.ok || !result.embedUrl) throw new Error(result.error || "This video cannot be embedded. You can still open its original source.");
      setTrendPlayer({ id: trend.id, url: result.embedUrl, provider: result.provider });
    } catch (error) {
      setTrendPlayerError({ id: trend.id, message: error instanceof Error ? error.message : "This video cannot be played here yet." });
    } finally {
      setTrendPlayerLoading(null);
    }
  }

  useEffect(() => {
    if (activeTab !== "Trending") return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setApprovedTrendsMessage("Tivva connection is unavailable."); return; }
    let active = true;
    setApprovedTrendsLoading(true);
    setApprovedTrendsMessage("");
    void supabase.from("trend_submissions").select("id,title,source_url,description,created_at").eq("status", "approved").order("reviewed_at", { ascending: false }).limit(50)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setApprovedTrendsMessage("Approved trends are temporarily unavailable. Please refresh.");
        else setApprovedTrends((data ?? []) as {id:string;title:string;source_url:string;description:string;created_at:string}[]);
        setApprovedTrendsLoading(false);
      });
    return () => { active = false; };
  }, [activeTab]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSignedIn(Boolean(data.session));
        setProfileEmail(data.session?.user.email ?? "");
        const metadata = data.session?.user.user_metadata ?? {};
        setProfileName(metadata.display_name ?? "");
        setProfileUsername(metadata.username ?? "");
        setProfileBio(metadata.bio ?? "");
        setProfilePhotoUrl(metadata.avatar_url ?? "");
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
      setProfileEmail(session?.user.email ?? "");
      const metadata = session?.user.user_metadata ?? {};
      setProfileName(metadata.display_name ?? "");
      setProfileUsername(metadata.username ?? "");
      setProfileBio(metadata.bio ?? "");
      setProfilePhotoUrl(metadata.avatar_url ?? "");
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      const likes = JSON.parse(window.localStorage.getItem("tivva-liked-videos") || "[]");
      const bookmarks = JSON.parse(window.localStorage.getItem("tivva-saved-videos") || "[]");
      if (Array.isArray(likes)) setLiked(likes);
      if (Array.isArray(bookmarks)) setSaved(bookmarks);
    } catch { /* Ignore unavailable/corrupt local storage. */ }
    finally { setEngagementHydrated(true); }
  }, []);

  useEffect(() => {
    if (!engagementHydrated) return;
    try { window.localStorage.setItem("tivva-liked-videos", JSON.stringify(liked)); } catch {}
  }, [liked, engagementHydrated]);

  useEffect(() => {
    if (!engagementHydrated) return;
    try { window.localStorage.setItem("tivva-saved-videos", JSON.stringify(saved)); } catch {}
  }, [saved, engagementHydrated]);


  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem("tivva-following-creators") || "[]");
      if (Array.isArray(stored)) setFollowing(stored.filter((item) => typeof item === "string"));
    } catch {}
    finally { setFollowsHydrated(true); }
  }, []);

  useEffect(() => {
    if (!followsHydrated) return;
    try { window.localStorage.setItem("tivva-following-creators", JSON.stringify(following)); } catch {}
  }, [following, followsHydrated]);

  useEffect(() => {
    if (!signedIn || uploadedClips.length === 0) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user || !active) return;
      const { data } = await supabase.from("creator_follows").select("following_id").eq("follower_id", user.id);
      if (!active || !data) return;
      const followedIds = new Set(data.map((row) => row.following_id));
      const followedHandles = uploadedClips.filter((clip) => clip.uploadedBy && followedIds.has(clip.uploadedBy)).map((clip) => clip.creator);
      setFollowing((prev) => Array.from(new Set([...prev, ...followedHandles])));
    });
    return () => { active = false; };
  }, [signedIn, uploadedClips]);

  const createNotification = async (recipientId: string, type: string, message: string, videoId?: string | null) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !signedIn) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id === recipientId) return;
    const actorName = profileName || profileUsername || user.user_metadata?.display_name || user.email?.split("@")[0] || "Tivva user";
    const { error } = await supabase.from("tivva_notifications").insert({ recipient_id: recipientId, actor_id: user.id, actor_name: actorName, type, message, video_id: videoId ? String(videoId) : null });
    if (error) console.warn("Tivva notification:", error.message);
  };

  const loadNotifications = async (markRead = false) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setNotificationMessage("Tivva connection is unavailable."); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setNotificationMessage("Please sign in to view notifications."); return; }
    setNotificationsLoading(true); setNotificationMessage("");
    if (markRead) await supabase.from("tivva_notifications").update({ read_at: new Date().toISOString() }).eq("recipient_id", user.id).is("read_at", null);
    const { data, error } = await supabase.from("tivva_notifications").select("id,actor_name,type,message,video_id,created_at,read_at").eq("recipient_id", user.id).order("created_at", { ascending: false }).limit(100);
    setNotificationsLoading(false);
    if (error) { setNotificationMessage(error.message.includes("tivva_notifications") ? "Notifications database is not set up yet. Please complete the setup step." : error.message); return; }
    setNotifications(data ?? []);
  };

  const toggleFollow = async (clip: TivvaClip) => {
    const wasFollowing = following.includes(clip.creator);
    setFollowing((prev) => wasFollowing ? prev.filter((handle) => handle !== clip.creator) : prev.includes(clip.creator) ? prev : [...prev, clip.creator]);
    if (!signedIn || !clip.uploadedBy) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const request = wasFollowing
      ? supabase.from("creator_follows").delete().eq("follower_id", user.id).eq("following_id", clip.uploadedBy)
      : supabase.from("creator_follows").upsert({ follower_id: user.id, following_id: clip.uploadedBy }, { onConflict: "follower_id,following_id", ignoreDuplicates: true });
    const { error } = await request;
    if (error) console.warn("Tivva follow sync:", error.message);
    else if (!wasFollowing) await createNotification(clip.uploadedBy, "follow", "started following you");
  };
  useEffect(() => {
    let active = true;
    const loadDiscoveryVideos = async () => {
      try {
        const response = await fetch("/api/discovery", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Starter videos are temporarily unavailable.");
        if (!active) return;
        const mapped = (result.videos ?? []).slice(0, 8).map((video: {
          id: string; videoUrl: string; creator: string; name: string; caption: string;
          tags: string; likes: string; comments: string; color: string; initials: string;
          sound: string; sourceUrl: string; sourceCredit: string; license: string;
          licenseUrl: string; category: string;
        }): TivvaClip => ({
          id: video.id, videoUrl: video.videoUrl, creator: video.creator, name: video.name,
          caption: video.caption, tags: video.tags, likes: video.likes, comments: video.comments,
          color: video.color, initials: video.initials, sound: video.sound,
          sourceUrl: video.sourceUrl, sourceCredit: video.sourceCredit,
          license: video.license, licenseUrl: video.licenseUrl, category: video.category
        }));
        setDiscoveryClips(mapped);
        setDiscoveryMessage(mapped.length ? "" : "We're preparing more licensed starter videos. Check back soon.");
      } catch (error) {
        if (!active) return;
        setDiscoveryMessage(error instanceof Error ? error.message : "Starter videos are temporarily unavailable.");
      }
    };
    void loadDiscoveryVideos();
    return () => { active = false; };
  }, []);

  // TikTok-style feed playback: only the video mostly visible on screen plays.
  useEffect(() => {
    const videoElements = Array.from(document.querySelectorAll<HTMLVideoElement>(".video-stage video.uploaded-video"));
    if (!videoElements.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
          video.muted = true;
          const playback = video.play();
          if (playback && typeof playback.catch === "function") playback.catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: [0, 0.25, 0.65, 0.9] });
    videoElements.forEach((video) => {
      video.muted = true;
      video.playsInline = true;
      observer.observe(video);
    });
    return () => {
      observer.disconnect();
      videoElements.forEach((video) => video.pause());
    };
  }, [discoveryClips, uploadedClips, activeTab, searchQuery, following]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    const loadVideoPosts = async () => {
      const { data, error } = await supabase
        .from("video_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (!active || error || !data) return;
      setUploadedClips(data.map((post) => ({
        id: post.id,
        creator: post.creator_username || "tivva.creator",
        name: post.creator_name || "Tivva Creator",
        caption: post.caption || "",
        tags: post.tags || "#Tivva #MyTivvaMoment",
        likes: "0",
        comments: "0",
        color: "sunset",
        initials: post.creator_initials || "TC",
        sound: "Original sound",
        videoUrl: post.video_url,
        uploadedBy: post.user_id
      })));
    };
    void loadVideoPosts();
    return () => { active = false; };
  }, []);

  const beginSignup = () => { setShowLogin(false); setShowSignup(false); setLocationMessage(""); setShowLocationSetup(true); };

  const requestDeviceLocation = () => {
    setLocationMessage("");
    if (!navigator.geolocation) { setLocationMessage("Your browser does not support location. Choose your country and city instead."); return; }
    navigator.geolocation.getCurrentPosition((position) => {
      setLocationCoordinates({ latitude: Math.round(position.coords.latitude * 10) / 10, longitude: Math.round(position.coords.longitude * 10) / 10 });
      setLocationChoice("gps");
      setLocationMessage("Location permission granted. Your approximate area is ready.");
    }, (error) => {
      setLocationMessage(error.code === error.PERMISSION_DENIED ? "Location permission was not granted. You can choose your country and city manually." : "We couldn't get your location. Please try again or choose manually.");
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  };

  const continueWithLocation = () => {
    if (locationChoice === "gps" && locationCoordinates) { setShowLocationSetup(false); setShowSignup(true); return; }
    if (locationChoice === "manual" && locationCountry.trim() && locationCity.trim()) { setShowLocationSetup(false); setShowSignup(true); return; }
    setLocationMessage("Allow location access or enter both your country and city to continue.");
  };

  const getSignupLocation = () => locationChoice === "gps" && locationCoordinates
    ? { location_method: "approximate_device", location_latitude: locationCoordinates.latitude, location_longitude: locationCoordinates.longitude }
    : { location_method: "manual", location_country: locationCountry.trim(), location_city: locationCity.trim() };

  const handleAuth = async () => {
    setAuthMessage("");
    if (password.length < 8) {
      setAuthMessage("Your password must be at least 8 characters.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthMessage("Tivva connection is not configured yet. Please try again after setup.");
      return;
    }
    setAuthBusy(true);
    try {
      if (authMethod === "phone") {
        if (!/^\\+[1-9]\\d{7,14}$/.test(phone.trim())) {
          throw new Error("Enter your phone number with country code, for example +2348012345678.");
        }
        if (showSignup) {
          if (phoneStep === "details") {
            const response = await fetch("/api/phone/send", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone: phone.trim() })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Could not send your code.");
            setPhoneStep("code");
            setAuthMessage("We sent an SMS code. Enter it below to verify your number.");
            return;
          }
          const response = await fetch("/api/phone/verify", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone: phone.trim(), code: otp.trim(), password, location: getSignupLocation() })
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "Phone verification failed.");
          const { error } = await supabase.auth.signInWithPassword({ phone: phone.trim(), password });
          if (error) throw error;
          setAuthMessage("Your phone is verified. Welcome to Tivva!");
          setShowLogin(false);
          setShowSignup(false);
        } else {
          const { error } = await supabase.auth.signInWithPassword({ phone: phone.trim(), password });
          if (error) throw error;
          setAuthMessage("You're signed in to Tivva.");
          setShowLogin(false);
          setShowSignup(false);
        }
      } else {
        if (!email.trim()) throw new Error("Enter your email address.");
        if (showSignup) {
          const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: getSignupLocation() } });
          if (error) throw error;
          setAuthMessage("Account request received. Check your email for a confirmation link.");
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
          if (error) throw error;
          if (!data.session) throw new Error("Tivva could not establish your login session. Please try again.");
          setSignedIn(true);
          setProfileEmail(data.session.user.email ?? email.trim());
          setShowLogin(false);
          setShowSignup(false);
          setAuthMessage("You're signed in to Tivva.");
        }
      }
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "We couldn't complete that request. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const saveProfile = async () => {
    setProfileMessage("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setProfileMessage("Tivva connection is not available. Please refresh and try again.");
      return;
    }
    const cleanUsername = profileUsername.trim().replace(/^@/, "").toLowerCase();
    if (cleanUsername && !/^[a-z0-9_.]{3,24}$/.test(cleanUsername)) {
      setProfileMessage("Username must be 3–24 characters and use only letters, numbers, dots or underscores.");
      return;
    }
    if (profilePhotoUrl.trim() && !/^https:\/\//i.test(profilePhotoUrl.trim())) {
      setProfileMessage("Please use a photo link beginning with https://.");
      return;
    }
    setProfileSaving(true);
    try {
      const updatePromise = supabase.auth.updateUser({
        data: {
          display_name: profileName.trim(),
          username: cleanUsername,
          bio: profileBio.trim(),
          avatar_url: profilePhotoUrl.trim()
        }
      });
      const timeoutPromise = new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(new Error("Saving is taking too long. Please check your connection and try again.")), 20000);
      });
      const { error } = await Promise.race([updatePromise, timeoutPromise]);
      if (error) {
        setProfileMessage(error.message);
        return;
      }
      setProfileUsername(cleanUsername);
      setProfileMessage("Your profile has been saved.");
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : "We couldn't save your profile. Please try again.");
    } finally {
      setProfileSaving(false);
    }
  };

  const uploadProfilePhoto = async (file: File) => {
    setProfileMessage("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setProfileMessage("Tivva connection is not available. Refresh and try again."); return; }
    if (!file.type.startsWith("image/")) { setProfileMessage("Choose an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setProfileMessage("Photo must be 5 MB or smaller."); return; }
    setPhotoUploading(true);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Please log in again before uploading your photo.");
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${user.id}/profile-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("profile-photos").upload(path, file, { upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("profile-photos").getPublicUrl(path);
      setProfilePhotoUrl(data.publicUrl);
      setProfileMessage("Photo uploaded. Tap Save profile to keep it.");
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : "Photo upload failed. Please try again.");
    } finally {
      setPhotoUploading(false);
    }
  };


  const uploadVideo = async () => {
    setVideoMessage("");
    if (!videoFile) { setVideoMessage("Choose a video from your gallery first."); return; }
    if (!signedIn) { setVideoMessage("Please log in before uploading."); return; }
    if (!videoFile.type.startsWith("video/")) { setVideoMessage("Choose a video file."); return; }
    if (videoFile.size > 50 * 1024 * 1024) { setVideoMessage("Video must be 50 MB or smaller for this first version."); return; }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setVideoMessage("Tivva connection is unavailable. Refresh and try again."); return; }
    setVideoUploading(true);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Please log in again before uploading.");
      const ext = videoFile.name.split(".").pop()?.toLowerCase() || "mp4";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("tivva-videos").upload(path, videoFile, { contentType: videoFile.type, upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("tivva-videos").getPublicUrl(path);
      const meta = user.user_metadata ?? {};
      const newClip: TivvaClip = {
        id: Date.now(), creator: meta.username || user.email?.split("@")[0] || "tivva.creator",
        name: meta.display_name || "Tivva Creator", caption: videoCaption.trim() || "My moment on Tivva ✨",
        tags: "#Tivva #MyTivvaMoment", likes: "0", comments: "0", color: "sunset",
        initials: (meta.display_name || "TC").slice(0, 2).toUpperCase(),
        sound: "Original sound", videoUrl: data.publicUrl, uploadedBy: user.id
      };
      const { data: savedPost, error: postError } = await supabase.from("video_posts").insert({
        user_id: user.id,
        video_url: data.publicUrl,
        caption: newClip.caption,
        creator_username: newClip.creator,
        creator_name: newClip.name,
        creator_initials: newClip.initials,
        tags: newClip.tags
      }).select("id").single();
      if (postError || !savedPost) {
        await supabase.storage.from("tivva-videos").remove([path]);
        throw postError;
      }
      newClip.id = savedPost.id;
      setUploadedClips((prev) => [newClip, ...prev]);
      setVideoMessage("Your video is uploaded and added to this feed!");
      setVideoFile(null); setVideoCaption(""); setShowVideoUpload(false);
    } catch (error) {
      setVideoMessage(error instanceof Error ? error.message : "Video upload failed. Please try again.");
    } finally { setVideoUploading(false); }
  };

  const openComments = async (clip: TivvaClip) => {
    if (!signedIn) { setShowLogin(true); return; }
    setCommentsClip(clip);
    setCommentsOpen(true);
    setCommentsList([]);
    setCommentDraft("");
    setCommentMessage("");
    const isUploadedPost = typeof clip.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clip.id);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setCommentMessage("Tivva connection is unavailable. Refresh and try again."); return; }
    setCommentsLoading(true);
    const { data, error } = isUploadedPost
      ? await supabase.from("video_comments").select("id,comment,created_at,user_id").eq("post_id", clip.id).order("created_at", { ascending: true })
      : await supabase.from("preview_video_comments").select("id,comment,created_at,user_id").eq("clip_id", String(clip.id)).order("created_at", { ascending: true });
    setCommentsLoading(false);
    if (error) { setCommentMessage(error.message); return; }
    setCommentsList(data ?? []);
  };

  const sendComment = async () => {
    const text = commentDraft.trim();
    if (!text) { setCommentMessage("Write a comment first."); return; }
    if (!commentsClip) { setCommentMessage("Choose a video to comment on."); return; }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setCommentMessage("Tivva connection is unavailable."); return; }
    setCommentSending(true);
    setCommentMessage("");
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) { setCommentSending(false); setCommentMessage("Please log in again to comment."); return; }
    const isUploadedPost = typeof commentsClip.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(commentsClip.id);
    const { data, error } = isUploadedPost
      ? await supabase.from("video_comments").insert({ post_id: commentsClip.id, user_id: user.id, comment: text }).select("id,comment,created_at,user_id").single()
      : await supabase.from("preview_video_comments").insert({ clip_id: String(commentsClip.id), user_id: user.id, comment: text }).select("id,comment,created_at,user_id").single();
    setCommentSending(false);
    if (error) { setCommentMessage(error.message); return; }
    setCommentsList((prev) => [...prev, data]);
    setCommentDraft("");
    if (isUploadedPost && commentsClip.uploadedBy) await createNotification(commentsClip.uploadedBy, "comment", `commented: ${text.slice(0, 120)}`, String(commentsClip.id));
  };

  const toggleEngagement = (kind: "like" | "save", id: number | string) => {
    const clipId = String(id);
    const list = kind === "like" ? liked : saved;
    const setter = kind === "like" ? setLiked : setSaved;
    const isActive = list.some((item) => String(item) === clipId);
    setter((previous) => isActive
      ? previous.filter((item) => String(item) !== clipId)
      : previous.some((item) => String(item) === clipId) ? previous : [...previous, clipId]);
    setEngagementMessage("");
    // Local persistence makes likes/bookmarks respond immediately, even if offline or database syncing fails.
    if (signedIn) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) void supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return;
        const query = isActive
          ? supabase.from("video_engagements").delete().eq("user_id", user.id).eq("clip_id", clipId).eq("engagement_type", kind)
          : supabase.from("video_engagements").upsert({ user_id: user.id, clip_id: clipId, engagement_type: kind }, { onConflict: "user_id,clip_id,engagement_type", ignoreDuplicates: true });
        void query.then(async ({ error }) => {
          if (error) { console.warn("Tivva engagement sync:", error.message); return; }
          if (kind === "like" && !isActive) {
            const target = [...uploadedClips, ...clips].find((clip) => String(clip.id) === clipId);
            if (target?.uploadedBy) await createNotification(target.uploadedBy, "like", "liked your video", clipId);
          }
        });
      });
    }
  };



  const submitTrend = async () => {
    const title = trendTitle.trim();
    const sourceUrl = trendSourceUrl.trim();
    if (!signedIn) { setShowTrendSubmit(false); setShowLogin(true); return; }
    if (!title || !sourceUrl) { setTrendSubmitMessage("Please add a trend title and source link."); return; }
    let parsedUrl: URL;
    try { parsedUrl = new URL(sourceUrl); } catch { setTrendSubmitMessage("Enter a valid link beginning with https://"); return; }
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") { setTrendSubmitMessage("Only web links are accepted."); return; }
    if (trendSubmissionType === "licensed_content" && !trendPermission) { setTrendSubmitMessage("Please confirm that you own this content or have permission for Tivva to feature it."); return; }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setTrendSubmitMessage("Tivva is not connected right now. Please try again."); return; }
    setTrendSubmitting(true);
    setTrendSubmitMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setTrendSubmitting(false); setShowTrendSubmit(false); setShowLogin(true); return; }
    const { error } = await supabase.from("trend_submissions").insert({
      user_id: user.id,
      submission_type: trendSubmissionType,
      title,
      source_url: sourceUrl,
      description: trendDescription.trim(),
      rights_confirmed: trendSubmissionType === "licensed_content" ? trendPermission : false,
      status: "pending"
    });
    setTrendSubmitting(false);
    if (error) {
      console.error("Tivva trend submission:", error.message);
      setTrendSubmitMessage(`Submission failed: ${error.message}. Please send this exact message to Tivva support.`);
      return;
    }
    setTrendSubmitMessage("Thanks! Your trend has been sent for review.");
    setTrendTitle("");
    setTrendSourceUrl("");
    setTrendDescription("");
    setTrendPermission(false);
    setTrendSubmissionType("link_suggestion");
  };

  const trendCategories = ["All", "Entertainment", "Food", "Travel", "Music", "Fashion", "Challenges"];
  const feedSource = discoveryClips.length > 0 ? [...discoveryClips, ...uploadedClips] : [...uploadedClips, ...clips];
  const filteredClips = feedSource.filter((clip) => {
    const searchable = `${clip.name} ${clip.creator} ${clip.caption} ${clip.tags} ${clip.sound}`.toLowerCase();
    const matchesSearch = !searchQuery.trim() || searchable.includes(searchQuery.trim().replace(/^#/, "").toLowerCase());
    const matchesFollowing = activeTab !== "Following" || following.includes(clip.creator);
    const matchesDiscover = activeTab !== "Discover" || Boolean(clip.uploadedBy);
    const categoryTerms: Record<string, string[]> = {
      Entertainment: ["fun", "comedy", "entertain", "moment", "daily"],
      Animals: ["animal", "wildlife", "puppy", "kitten", "bird"],
      Nature: ["nature", "ocean", "waterfall", "forest"],
      Sports: ["sport", "football", "basketball"],
      Food: ["food", "taste", "street", "flavour", "cook", "recipe"],
      Travel: ["travel", "trip", "place", "journey", "explore"],
      Music: ["music", "sound", "song", "dance"],
      Fashion: ["fashion", "style", "outfit", "beauty"],
      Challenges: ["challenge", "trend", "tivva"]
    };
    const matchesCategory = activeTab !== "Trending" || trendCategory === "All" || (categoryTerms[trendCategory] || []).some((term) => searchable.includes(term));
    return matchesSearch && matchesFollowing && matchesDiscover && matchesCategory;
  });

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Tivva home"><span className="brand-mark">t</span><span>tivva</span><i>.</i></a>
        <form className="search-box" role="search" onSubmit={(event) => { event.preventDefault(); setSearchQuery(searchQuery.trim()); setShowNotifications(false); setShowProfile(false); setViewedCreator(null); setActiveTab("For You"); }}><Search size={17} /><input aria-label="Search Tivva" type="search" enterKeyHint="search" placeholder="Search creators, videos and hashtags" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setShowNotifications(false); setShowProfile(false); setViewedCreator(null); }} /><button className="search-submit" type="submit" aria-label="Submit search" onClick={() => { setSearchQuery((current) => current.trim()); setShowNotifications(false); setShowProfile(false); setViewedCreator(null); setActiveTab("For You"); }}>Search</button></form>
        <div className="top-actions">
          <button className="upload-button" onClick={() => signedIn ? setShowVideoUpload(true) : setShowLogin(true)}><PlusSquare size={17} /> Upload</button>
          {signedIn ? <span className="login-button" aria-live="polite">Signed in</span> : <><button className="login-button" onClick={() => setShowLogin(true)}>Log in</button><button className="signup-button" onClick={beginSignup}>Sign up</button></>}
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      <div className="layout">
        <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
          <nav className="main-nav">
            <button className={activeTab === "For You" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("For You"); setSearchQuery(""); }}><Home size={20} /> For You</button>
            <button className={activeTab === "Discover" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("Discover"); setSearchQuery(""); setShowNotifications(false); setShowProfile(false); setViewedCreator(null); setMenuOpen(false); }}><Compass size={20} /> Discover</button>
            <button className="nav-item" onClick={() => signedIn ? setShowVideoUpload(true) : setShowLogin(true)}><PlusSquare size={20} /> Upload video</button>
            <button className="nav-item notifications-nav" onClick={() => { setMenuOpen(false); if (signedIn) { setShowNotifications(true); void loadNotifications(true); } else { setShowLogin(true); } }}><Bell size={20} /> Notifications</button>
            <button className="nav-item" onClick={() => setShowLogin(true)}><MessageCircle size={20} /> Inbox</button>
            <button className="nav-item" onClick={() => signedIn ? setShowProfile(true) : setShowLogin(true)}><UserRound size={20} /> Profile</button>
          </nav>
          <div className="sidebar-divider" />
          <p className="side-label">Your world starts here</p>
          <p className="side-copy">Log in to follow creators, save videos and build your own community.</p>
          <button className="outline-signup" onClick={() => setShowSignup(true)}>Create an account</button>
          <div className="sidebar-note"><ShieldCheck size={15} /> A space for real creativity.</div>
          <div className="side-footer">About · Guidelines · Privacy · Terms<br/>© 2026 Tivva</div>
        </aside>

        <section className="feed-column">
          {showNotifications && signedIn ? (<div className="profile-page notifications-page">
            <div className="profile-topline"><div><span className="eyebrow">YOUR COMMUNITY</span><h1>Notifications.</h1><p className="profile-email">Likes, comments and new followers.</p></div><button className="following-select" onClick={() => setShowNotifications(false)}>Back to feed</button></div>
            <button className="notification-refresh" onClick={() => void loadNotifications(true)}>Refresh notifications</button>
            {notificationMessage && <p className="comments-message" role="status">{notificationMessage}</p>}
            {notificationsLoading ? <p className="notifications-empty">Loading notifications...</p> : notifications.length === 0 ? <div className="notifications-empty"><Bell size={28}/><strong>You’re all caught up.</strong><span>Likes, comments and follows will show up here.</span></div> : <div className="notification-list">{notifications.map((item) => <article className="notification-item" key={item.id}><div className={`notification-icon ${item.type}`}>{item.type === "like" ? <Heart size={17}/> : item.type === "comment" ? <MessageCircle size={17}/> : <UserRound size={17}/>}</div><div className="notification-copy"><strong>{item.actor_name}</strong><span>{item.message}</span><small>{new Date(item.created_at).toLocaleString()}</small></div>{!item.read_at && <span className="notification-unread" aria-label="Unread"/>}</article>)}</div>}
          </div>) : viewedCreator ? (<div className="profile-page creator-profile-page">
            <div className="profile-topline">
              <div><span className="eyebrow">CREATOR PROFILE</span><h1>{viewedCreator.name}</h1><p className="profile-email">@{viewedCreator.creator}</p></div>
              <button className="following-select" onClick={() => setViewedCreator(null)}>Back to feed</button>
            </div>
            <div className="creator-profile-header">
              <div className="creator-profile-avatar">{viewedCreator.initials}</div>
              <div className="creator-profile-stats">
                <div><strong>{[...uploadedClips, ...clips].filter((c) => c.creator === viewedCreator.creator).length}</strong><span>Videos</span></div>
                <div><strong>{following.includes(viewedCreator.creator) ? "Following" : "—"}</strong><span>Status</span></div>
              </div>
              <p className="creator-profile-bio">{viewedCreator.uploadedBy ? "Tivva creator sharing moments with the community." : "Tivva preview creator. Discover their moments on Tivva."}</p>
              <button className={following.includes(viewedCreator.creator) ? "follow-button is-following creator-profile-follow" : "follow-button creator-profile-follow"} onClick={() => void toggleFollow(viewedCreator)}>{following.includes(viewedCreator.creator) ? "Following" : "Follow creator"}</button>
            </div>
            <h2 className="creator-posts-heading">Videos</h2>
            <div className="creator-post-list">
              {[...uploadedClips, ...clips].filter((c) => c.creator === viewedCreator.creator).map((c) => (
                <article className="creator-post-item" key={c.id}>
                  <div className={`creator-post-thumb ${c.color}`}>{c.videoUrl ? <video src={c.videoUrl} muted playsInline /> : <span>{c.initials}</span>}</div>
                  <div><strong>{c.caption}</strong><small>{c.tags}</small><button className="creator-post-open" onClick={() => { setViewedCreator(null); setActiveTab("For You"); }}>Return to feed</button></div>
                </article>
              ))}
            </div>
          </div>) : (showProfile && signedIn) ? (<div className="profile-page">
            <div className="profile-topline"><div><span className="eyebrow">YOUR TIVVA ACCOUNT</span><h1>Your profile.</h1><p className="profile-email">{profileEmail || "Signed-in account"}</p></div><button className="following-select" onClick={() => setShowProfile(false)}>Back to feed</button></div>
            <div className="profile-editor">
              <div className="profile-avatar-preview">{profilePhotoUrl ? <img src={profilePhotoUrl} alt="Your profile" /> : <UserRound size={34} />}</div>
              <p className="profile-hint">Upload a photo from your phone and tell the Tivva community about yourself.</p><label className="photo-upload-label"><span>{photoUploading ? "Uploading photo..." : "Choose photo from gallery"}</span><input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadProfilePhoto(file); event.currentTarget.value = ""; }} disabled={photoUploading} /></label>
              <label>Display name<input value={profileName} onChange={(event) => setProfileName(event.target.value)} maxLength={50} placeholder="Your name" /></label>
              <label>Username<input value={profileUsername} onChange={(event) => setProfileUsername(event.target.value)} maxLength={24} placeholder="yourusername" /></label>
              <label>Bio<textarea value={profileBio} onChange={(event) => setProfileBio(event.target.value)} maxLength={160} rows={4} placeholder="A little about you..." /></label>
              <label>Profile photo link (optional)<input type="url" value={profilePhotoUrl} onChange={(event) => setProfilePhotoUrl(event.target.value)} placeholder="https://..." /></label>
              <div className="profile-count">{profileBio.length}/160 characters</div>
              {profileMessage && <p className="profile-message" role="status">{profileMessage}</p>}
              <button className="profile-save" onClick={saveProfile} disabled={profileSaving}>{profileSaving ? "Saving..." : "Save profile"}</button>
            </div>
          </div>) : (<><div className="feed-heading">
            <div><span className="eyebrow"><Sparkles size={13} /> YOUR DAILY DOSE OF DISCOVERY</span><h1>Find your <span>moment.</span></h1></div>
            <button className="following-select" onClick={() => setActiveTab(activeTab === "For You" ? "Following" : "For You")}>{activeTab}<ChevronDown size={15}/></button>
          </div>
          <div className="feed-tabs">
            {["For You", "Following", "Trending", "Discover"].map((tab) => <button key={tab} className={activeTab === tab ? "tab active-tab" : "tab"} onClick={() => setActiveTab(tab)}>{tab}</button>)}
          </div>
          {activeTab === "Trending" && <section className="trending-hub" aria-label="Trending topics">
            <div className="trending-hub-heading"><span className="eyebrow"><Sparkles size={13}/> TIVVA TREND RADAR</span><h2>Trending <span>now.</span></h2><p>Explore topics and videos shared by the Tivva community. Sponsored trends will be clearly labelled.</p></div>
            <div className="trend-category-list" aria-label="Filter trending topics">
              {trendCategories.map((category) => <button key={category} className={trendCategory === category ? "trend-category active" : "trend-category"} onClick={() => setTrendCategory(category)}>{category}</button>)}
            </div>
            <div className="trend-disclosure"><ShieldCheck size={15}/><span>We feature content shared on Tivva or submitted with permission. External media will only appear through authorized embeds or licensed use.</span></div>
            <button className="trend-suggest-button" onClick={() => { if (signedIn) { setTrendSubmitMessage(""); setShowTrendSubmit(true); } else setShowLogin(true); }}>Suggest a trend <span>＋</span></button>
          </section>}
          {activeTab === "Trending" && <section className="approved-trends" aria-label="Approved Tivva trends">
            <div className="approved-trends-heading"><div><span className="eyebrow">TIVVA COMMUNITY PICKS</span><h2>Approved trends</h2><p>Ideas reviewed by Tivva. Open the original source to explore the trend.</p></div><span className="approved-trends-count">{approvedTrends.length} {approvedTrends.length === 1 ? "trend" : "trends"}</span></div>
            {approvedTrendsLoading ? <p className="approved-trends-empty">Loading approved trends…</p> : approvedTrendsMessage ? <p className="approved-trends-empty" role="status">{approvedTrendsMessage}</p> : approvedTrends.length === 0 ? <div className="approved-trends-empty"><strong>No approved trends yet</strong><span>When Tivva approves a suggestion, it will appear here.</span></div> : <div className="approved-trends-list">{approvedTrends.filter((trend) => {
              const text = `${trend.title} ${trend.description}`.toLowerCase();
              const matchesSearch = !searchQuery.trim() || text.includes(searchQuery.trim().replace(/^#/, "").toLowerCase());
              const terms: Record<string,string[]> = { Entertainment:["fun","comedy","entertain","dance","challenge"], Food:["food","taste","cook","recipe"], Travel:["travel","trip","place"], Music:["music","song","dance"], Fashion:["fashion","style","outfit"], Challenges:["challenge","trend","dance"] };
              const matchesCategory = trendCategory === "All" || (terms[trendCategory] || []).some((term) => text.includes(term));
              return matchesSearch && matchesCategory;
            }).map((trend) => {
              const category = getTrendCategoryLabel(trend.title, trend.description);
              const source = getTrendSourceLabel(trend.source_url);
              return <article className="approved-trend-card" key={trend.id}>
                <div className="approved-trend-cover">
                  <div className="approved-trend-cover-top"><span><Sparkles size={13}/> TIVVA TREND SPOTLIGHT</span><span className="approved-trend-source-pill">{source}</span></div>
                  <div className="approved-trend-cover-art"><span className="approved-trend-orbit orbit-one"/><span className="approved-trend-orbit orbit-two"/><Sparkles size={34}/></div>
                  <div className="approved-trend-cover-bottom"><span>COMMUNITY PICK</span><span>{category}</span></div>
                </div>
                <div className="approved-trend-card-body">
                  <div className="approved-trend-top"><span>✓ APPROVED BY TIVVA</span><small>EDITOR-REVIEWED</small></div>
                  <h3>{trend.title}</h3>
                  {trend.description && <p>{trend.description}</p>}
                  <button className="approved-trend-watch" onClick={() => void playApprovedTrend(trend)} disabled={trendPlayerLoading === trend.id}>
                    <Play size={15} fill="currentColor"/> {trendPlayerLoading === trend.id ? "Loading player…" : "Watch on Tivva"}
                  </button>
                  {trendPlayer?.id === trend.id && <div className="approved-trend-player">
                    <div className="approved-trend-player-label"><span><Play size={12}/> PLAYING ON TIVVA</span><span>{trendPlayer.provider}</span></div>
                    <iframe src={trendPlayer.url} title={`Tivva player: ${trend.title}`} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"/>
                  </div>}
                  {trendPlayerError?.id === trend.id && <p className="approved-trend-player-error" role="status">{trendPlayerError.message} <a href={trend.source_url} target="_blank" rel="noopener noreferrer">Open original source</a></p>}
                  <a href={trend.source_url} target="_blank" rel="noopener noreferrer">Explore original trend <ExternalLink size={14}/></a>
                  <small className="approved-trend-date">Original content stays on {source}. Tivva links to the source.</small>
                </div>
              </article>;
            })}</div>}
            <p className="approved-trends-footnote"><ShieldCheck size={14}/> Approval means Tivva reviewed the suggestion. It does not grant permission to copy, host, or monetize third-party media.</p>
          </section>}
          {discoveryMessage && <p className="comments-message" role="status">{discoveryMessage}</p>}{engagementMessage && <p className="comments-message" role="status">{engagementMessage}</p>}

          {filteredClips.map((clip, index) => (
            <article className="video-card" key={clip.id}>
              <div className={`video-stage ${clip.color}`}>
                {clip.videoUrl ? <video className="uploaded-video" src={clip.videoUrl} muted loop controls playsInline preload="none" /> : <><div className="stage-glow" />
                <div className="stage-content">
                  <span className="stage-kicker">TIVVA ORIGINALS</span>
                  <div className="stage-art">{index === 0 ? "MOMENTS" : index === 1 ? "TASTE IT." : "GO FURTHER."}</div>
                  <p>{index === 0 ? "Life happens in the little things." : index === 1 ? "A world of flavour awaits." : "Your next chapter is out there."}</p>
                  <div className="play-disc"><Play size={22} fill="currentColor" /></div>
                </div>
                <span className="preview-label"><Video size={12}/> VIDEO PREVIEW</span>
                <button className="sound-toggle" aria-label={muted ? "Unmute preview" : "Mute preview"} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={17}/> : <Volume2 size={17}/>}</button></>}
              </div>
              <div className="video-details">
                <div className="creator-row"><div className="avatar">{clip.initials}</div><button className="creator-meta creator-meta-clickable" onClick={() => setViewedCreator(clip)} aria-label={`Open ${clip.name} profile`}><strong>{clip.name}</strong><span>@{clip.creator}</span></button><button className={following.includes(clip.creator) ? "follow-button is-following" : "follow-button"} onClick={() => void toggleFollow(clip)}>{following.includes(clip.creator) ? "Following" : "Follow"}</button></div>
                <p className="caption">{clip.caption}</p><p className="hashtags">{clip.tags}</p>{clip.sourceCredit && <p className="sound-line">Credit: {clip.sourceCredit} · {clip.license}{clip.licenseUrl ? <> · <a href={clip.licenseUrl} target="_blank" rel="noopener noreferrer">Licence</a></> : null}{clip.sourceUrl ? <> · <a href={clip.sourceUrl} target="_blank" rel="noopener noreferrer">Source details</a></> : null}</p>}
                <div className="sound-line">♫ {clip.sound}</div>
                <div className="engagement">
                  <button className={liked.some((item) => String(item) === String(clip.id)) ? "engage active-like" : "engage"} onClick={() => void toggleEngagement("like", clip.id)}><Heart size={19} fill={liked.includes(clip.id) ? "currentColor" : "none"}/><span>{liked.includes(clip.id) ? "24.9K" : clip.likes}</span></button>
                  <button className="engage" onClick={() => void openComments(clip)}><MessageCircle size={19}/><span>{commentsClip?.id === clip.id && commentsOpen ? commentsList.length : clip.comments}</span></button>
                  <button className="engage" onClick={() => setShowLogin(true)}><Share2 size={19}/><span>Share</span></button>
                  <button className={saved.some((item) => String(item) === String(clip.id)) ? "engage saved" : "engage"} aria-label="Save video" onClick={() => void toggleEngagement("save", clip.id)}><Bookmark size={19} fill={saved.includes(clip.id) ? "currentColor" : "none"}/></button>
                </div>
              </div>
            </article>
          ))}
          {filteredClips.length === 0 && <div className="notifications-empty"><Search size={26}/><strong>{activeTab === "Trending" ? "No videos in this trend yet." : "No matches found."}</strong><span>{activeTab === "Trending" ? "Be among the first to share something in this category." : "Try another creator name, caption or hashtag."}</span></div>}
          <div className="end-feed"><span /> YOU&apos;RE RIGHT ON TIME <span /></div></>)}
        </section>

        <aside className="right-rail">
          <div className="welcome-card"><div className="welcome-orb">t.</div><span className="eyebrow">WELCOME TO TIVVA</span><h2>Your world.<br/>Your perspective.</h2><p>Discover voices, ideas and moments from everywhere.</p><button onClick={() => setShowSignup(true)}>Join the community <span>↗</span></button></div>
          <div className="trending-card"><div className="rail-title">What&apos;s happening <span>↗</span></div><div className="trend"><small>01 · CULTURE</small><strong>#MadeOnTivva</strong><span>Discover new creators</span></div><div className="trend"><small>02 · COMMUNITY</small><strong>#AroundTheWorld</strong><span>Stories without borders</span></div><div className="trend"><small>03 · CREATIVITY</small><strong>#MyTivvaMoment</strong><span>Show us your view</span></div></div>
          <div className="safety-note"><ShieldCheck size={17}/><div><strong>Creativity, with care.</strong><p>We&apos;re building a community where people can express themselves and feel respected.</p></div></div>
        </aside>
      </div>



      {commentsOpen && commentsClip && (
        <div className="modal-backdrop" onClick={() => setCommentsOpen(false)}>
          <section className="auth-modal comments-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Close comments" onClick={() => setCommentsOpen(false)}><X size={20}/></button>
            <span className="eyebrow">COMMUNITY CONVERSATION</span>
            <h2>Comments</h2>
            <p className="comments-video-caption">{commentsClip.caption}</p>
            <div className="comments-list">
              {commentsLoading && <p>Loading comments...</p>}
              {!commentsLoading && commentsList.length === 0 && <p className="comments-empty">No comments yet. Be the first to join the conversation.</p>}
              {!commentsLoading && commentsList.map((item) => (
                <div className="comment-item" key={item.id}>
                  <div className="comment-avatar">T</div>
                  <div><strong>Tivva user</strong><p>{item.comment}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
                </div>
              ))}
            </div>
            {commentMessage && <p role="status" className="comments-message">{commentMessage}</p>}
            {<div className="comment-compose"><textarea value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} maxLength={500} rows={3} placeholder="Write a comment..."/><button className="modal-submit" disabled={commentSending} onClick={() => void sendComment()}>{commentSending ? "Posting..." : "Post comment"}</button></div>}
          </section>
        </div>
      )}
      {showTrendSubmit && <div className="modal-backdrop" onClick={() => { if (!trendSubmitting) setShowTrendSubmit(false); }}><section className="auth-modal trend-submit-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close trend submission" onClick={() => { if (!trendSubmitting) setShowTrendSubmit(false); }}><X size={20}/></button><div className="modal-brand"><Sparkles size={25}/></div><span className="eyebrow">TIVVA TREND RADAR</span><h2>Suggest a trend.</h2><p>Share a link for our team to review. A link suggestion does not give Tivva permission to copy, host, or monetize someone else&apos;s content.</p><div className="trend-submission-options"><button type="button" className={trendSubmissionType === "link_suggestion" ? "trend-submission-option selected" : "trend-submission-option"} onClick={() => { setTrendSubmissionType("link_suggestion"); setTrendPermission(false); setTrendSubmitMessage(""); }}><strong>Suggest a trend link</strong><span>For discovery review only</span></button><button type="button" className={trendSubmissionType === "licensed_content" ? "trend-submission-option selected" : "trend-submission-option"} onClick={() => { setTrendSubmissionType("licensed_content"); setTrendSubmitMessage(""); }}><strong>Submit content to feature</strong><span>I own it or have permission</span></button></div><label>Trend title<input value={trendTitle} onChange={(event) => setTrendTitle(event.target.value)} maxLength={100} placeholder="e.g. A popular dance challenge"/></label><label>Original source link<input type="url" value={trendSourceUrl} onChange={(event) => setTrendSourceUrl(event.target.value)} placeholder="https://..."/></label><label>Why is it trending? (optional)<textarea className="video-caption-input" value={trendDescription} onChange={(event) => setTrendDescription(event.target.value)} maxLength={500} rows={3} placeholder="Tell us a little about this trend."/></label>{trendSubmissionType === "link_suggestion" ? <p className="trend-rights-note"><ShieldCheck size={15}/> Tivva will review the link only. We will not re-upload or monetize the original media without the necessary rights.</p> : <label className="trend-rights-check"><input type="checkbox" checked={trendPermission} onChange={(event) => setTrendPermission(event.target.checked)}/><span>I confirm that I own this content or have permission for Tivva to feature and use it as agreed.</span></label>}{trendSubmitMessage && <p className="trend-submit-message" role="status">{trendSubmitMessage}</p>}<button className="modal-submit" disabled={trendSubmitting} onClick={() => void submitTrend()}>{trendSubmitting ? "Sending..." : "Send for review"}</button><small>All submissions are reviewed before appearing on Tivva.</small></section></div>}
      {showVideoUpload && <div className="modal-backdrop" onClick={() => { if (!videoUploading) setShowVideoUpload(false); }}><section className="auth-modal video-upload-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close" onClick={() => { if (!videoUploading) setShowVideoUpload(false); }}><X size={20}/></button><div className="modal-brand"><Film size={26}/></div><span className="eyebrow">SHARE YOUR MOMENT</span><h2>Upload a video.</h2><p>Select a video from your phone gallery and share it with Tivva.</p><label className="video-file-picker"><Upload size={19}/><span>{videoFile ? videoFile.name : "Choose video from gallery"}</span><input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)}/></label>{videoFile && <video className="video-upload-preview" src={URL.createObjectURL(videoFile)} controls playsInline /> }<label>Caption<textarea className="video-caption-input" value={videoCaption} onChange={(e) => setVideoCaption(e.target.value)} maxLength={220} placeholder="What's happening in your video?" rows={3}/></label><small className="upload-limit">Video limit: 50 MB. Please upload a video you own or have permission to share.</small>{videoMessage && <p role="status">{videoMessage}</p>}<button className="modal-submit" disabled={videoUploading} onClick={uploadVideo}>{videoUploading ? "Uploading video..." : "Post video"}</button></section></div>}
      {showLocationSetup && <div className="modal-backdrop" onClick={() => setShowLocationSetup(false)}><section className="auth-modal location-setup-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close location setup" onClick={() => setShowLocationSetup(false)}><X size={20}/></button><div className="modal-brand"><Compass size={25}/></div><span className="eyebrow">PERSONALISE YOUR FEED</span><h2>Set your location.</h2><p>We use your approximate area to help surface relevant videos and local discoveries. You stay in control.</p><button type="button" className={locationChoice === "gps" ? "location-choice selected" : "location-choice"} onClick={requestDeviceLocation}><strong>Allow device location</strong><span>Use an approximate area from your phone</span></button><button type="button" className={locationChoice === "manual" ? "location-choice selected" : "location-choice"} onClick={() => { setLocationChoice("manual"); setLocationCoordinates(null); setLocationMessage(""); }}><strong>Choose location manually</strong><span>No GPS permission needed</span></button>{locationChoice === "manual" && <><label>Country<input value={locationCountry} onChange={(event) => setLocationCountry(event.target.value)} placeholder="e.g. Nigeria" autoComplete="country-name"/></label><label>City<input value={locationCity} onChange={(event) => setLocationCity(event.target.value)} placeholder="e.g. Lagos" autoComplete="address-level2"/></label></>}{locationMessage && <p role="status" className="location-setup-message">{locationMessage}</p>}<button className="modal-submit" onClick={continueWithLocation}>Continue to sign up</button><small>We do not track your live movements. You can change your location later in settings.</small></section></div>}
      {(showLogin || showSignup) && <div className="modal-backdrop" onClick={() => {setShowLogin(false);setShowSignup(false);}}><section className="auth-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close" onClick={() => {setShowLogin(false);setShowSignup(false);}}><X size={20}/></button><div className="modal-brand">t.</div><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>{showSignup ? "Join Tivva." : "Welcome back."}</h2><p>{showSignup ? "Create your account and find your people." : "Log in to continue your Tivva journey."}</p><div className="auth-methods"><button type="button" className={authMethod === "email" ? "auth-method active" : "auth-method"} onClick={() => {setAuthMethod("email");setPhoneStep("details");setAuthMessage("");}}>Email</button><button type="button" className={authMethod === "phone" ? "auth-method active" : "auth-method"} onClick={() => {setAuthMethod("phone");setPhoneStep("details");setAuthMessage("");}}>Phone</button></div>{authMethod === "email" ? <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com"/></label> : <><label>Phone number<input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+2348012345678"/></label>{showSignup && phoneStep === "code" && <label>SMS verification code<input inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="Enter the code sent to your phone"/></label>}</>}<label>Password<input type="password" autoComplete={showSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters"/></label>{authMessage && <p role="status" aria-live="polite">{authMessage}</p>}<button className="modal-submit" disabled={authBusy} onClick={handleAuth}>{authBusy ? "Please wait..." : showSignup && authMethod === "phone" && phoneStep === "details" ? "Send verification code" : showSignup ? authMethod === "phone" ? "Verify & create account" : "Create account" : "Log in"}</button><p className="modal-switch">{showSignup ? "Already on Tivva?" : "New to Tivva?"} <button onClick={() => {setShowSignup(!showSignup);setShowLogin(!showLogin);}}>{showSignup ? "Log in" : "Create an account"}</button></p><small>Keep your password private. Tivva uses secure Supabase authentication.</small></section></div>}

      <nav className="mobile-bottom"><button className={activeTab === "For You" ? "selected" : ""} onClick={() => { setActiveTab("For You"); setSearchQuery(""); }}><Home size={20}/>Home</button><button className={activeTab === "Discover" ? "selected" : ""} onClick={() => { setActiveTab("Discover"); setSearchQuery(""); setShowNotifications(false); setShowProfile(false); setViewedCreator(null); }}><Compass size={20}/>Discover</button><button onClick={() => signedIn ? setShowVideoUpload(true) : setShowLogin(true)}><PlusSquare size={20}/>Upload</button><button onClick={() => { if (signedIn) { setShowNotifications(true); void loadNotifications(true); } else setShowLogin(true); }}><Bell size={20}/>Alerts</button><button onClick={() => signedIn ? setShowProfile(true) : setShowLogin(true)}><UserRound size={20}/>Profile</button></nav>
    </main>
  );
}