"use client";

import { useEffect, useRef, useState } from "react";
import { X, Edit3, Camera, Phone, MapPin } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface ProfileEditModalProps {
  isOpen: boolean;
  user: any | null;
  onClose: () => void;
  onSaved: (updatedUser: any) => void;
}

export default function ProfileEditModal({
  isOpen,
  user,
  onClose,
  onSaved,
}: ProfileEditModalProps) {
  const { dict } = useLanguage();
  const avatarRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setLocation(user.location || dict.common.bangladesh);
      setBio(user.bio || "");
      setAvatarUrl(user.avatarUrl || user.image || "");
    }
  }, [isOpen, user, dict.common.bangladesh]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 180;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx?.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setAvatarUrl(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, bio, location, avatarUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        onSaved(data.user);
      } else {
        alert(data.error || dict.common.networkError);
      }
    } catch {
      alert(dict.common.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.modals.profile.heading}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-brand-border rounded-3xl max-w-md w-full p-6 text-brand-text space-y-4 shadow-2xl"
      >
        <div className="flex justify-between items-center border-b border-brand-border pb-3">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-brand-purple" />
            <h3 className="font-extrabold text-sm">{dict.modals.profile.heading}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="text-brand-muted hover:text-brand-text"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center justify-center space-y-1.5">
            <input
              type="file"
              accept="image/*"
              ref={avatarRef}
              onChange={handleAvatarSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarRef.current?.click()}
              className="relative w-20 h-20 rounded-full border-2 border-dashed border-brand-purple p-0.5 overflow-hidden bg-brand-bg flex items-center justify-center group"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar preview" className="w-full h-full rounded-full object-cover" />
              ) : (
                <Camera className="w-6 h-6 text-brand-purple" />
              )}
            </button>
            <span className="text-[11px] text-brand-muted">{dict.modals.profile.avatarNotice}</span>
          </div>

          <div>
            <label className="text-[11px] font-bold text-brand-muted block mb-1">
              {dict.modals.profile.fullName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-brand-muted mb-1 flex items-center gap-1">
              <Phone className="w-3 h-3 text-brand-purple" />
              <span>{dict.modals.profile.phone}</span>
            </label>
            <input
              type="text"
              placeholder="017XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-brand-muted mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-brand-purple" />
              <span>{dict.modals.profile.location}</span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-brand-muted block mb-1">
              {dict.modals.profile.bio}
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-brand-bg border border-brand-border rounded-xl px-3 py-2 text-xs text-brand-text focus:border-brand-purple resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-brand-purple hover:bg-brand-deep disabled:opacity-50 text-white font-bold text-xs transition-colors"
          >
            {loading ? dict.modals.profile.saving : dict.modals.profile.saveBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
