import { useEffect, useState, type ReactNode } from "react";
import {
  Check,
  Copy,
  Download,
  Facebook,
  Link2,
  Loader2,
  MessageCircle,
  Share2,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  AyahShareOptions,
  blobToDataUrl,
  createAyahShareImage,
  downloadBlob,
  getAyahShareText,
  publishAyahShare,
} from "@/lib/ayahShareImage";

interface ShareAyahDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: AyahShareOptions | null;
}

type Platform = "whatsapp" | "telegram" | "twitter" | "facebook" | "linkedin" | "native";

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.227-8.66L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.458.02.889-.18 1.897-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

const platforms: {
  id: Platform;
  label: string;
  color: string;
  icon: ReactNode;
}[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    color: "bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20",
    icon: <MessageCircle className="w-5 h-5" />,
  },
  {
    id: "telegram",
    label: "Telegram",
    color: "bg-[#229ED9]/10 text-[#229ED9] hover:bg-[#229ED9]/20",
    icon: <TelegramIcon className="w-5 h-5" />,
  },
  {
    id: "twitter",
    label: "X / Twitter",
    color: "bg-foreground/5 text-foreground hover:bg-foreground/10",
    icon: <TwitterIcon className="w-5 h-5" />,
  },
  {
    id: "facebook",
    label: "Facebook",
    color: "bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/20",
    icon: <Facebook className="w-5 h-5" />,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    color: "bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2]/20",
    icon: <Link2 className="w-5 h-5" />,
  },
];

const ShareAyahDialog = ({ open, onOpenChange, options }: ShareAyahDialogProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !options) return;
    let revoked: string | null = null;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setShareUrl(null);
      setBlob(null);
      setPreviewUrl(null);
      try {
        const imageBlob = await createAyahShareImage(options);
        if (cancelled) return;
        setBlob(imageBlob);
        const url = URL.createObjectURL(imageBlob);
        revoked = url;
        setPreviewUrl(url);

        setPublishing(true);
        const dataUrl = await blobToDataUrl(imageBlob);
        const published = await publishAyahShare(options, dataUrl);
        if (!cancelled) setShareUrl(published.url);
      } catch (err) {
        console.error(err);
        if (!cancelled) toast.error("Could not prepare share image");
      } finally {
        if (!cancelled) {
          setLoading(false);
          setPublishing(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [open, options]);

  const caption = options ? getAyahShareText(options) : "";
  // X counts a link as 23 characters; leave room for it.
  const shortCaption = options ? getAyahShareText(options, 280 - 25) : "";

  const ensureShareUrl = async () => {
    if (shareUrl) return shareUrl;
    if (!blob || !options) throw new Error("Image not ready");
    setPublishing(true);
    try {
      const dataUrl = await blobToDataUrl(blob);
      const published = await publishAyahShare(options, dataUrl);
      setShareUrl(published.url);
      return published.url;
    } finally {
      setPublishing(false);
    }
  };

  const openWindow = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer,width=640,height=720");
  };

  const shareTo = async (platform: Platform) => {
    try {
      if (platform === "native") {
        if (!blob) return;
        const file = new File([blob], `sirat-ayah-${options?.ayahNumber || "verse"}.png`, {
          type: "image/png",
        });
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: "Sirat — Quran Ayah",
            text: caption,
            url: shareUrl || undefined,
          });
          toast.success("Shared");
          return;
        }
        if (navigator.share) {
          const url = await ensureShareUrl();
          await navigator.share({ title: "Sirat — Quran Ayah", text: caption, url });
          toast.success("Shared");
          return;
        }
        toast.message("Native share is not supported on this device");
        return;
      }

      const url = await ensureShareUrl();
      const text = `${caption}\n\n${url}`;

      // Download image so user can attach it where the platform allows
      if (blob) {
        downloadBlob(blob, `sirat-ayah-${options?.ayahNumber || "verse"}.png`);
      }

      switch (platform) {
        case "whatsapp":
          openWindow(`https://wa.me/?text=${encodeURIComponent(text)}`);
          toast.success("WhatsApp opened — image downloaded to attach");
          break;
        case "telegram":
          openWindow(
            `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(caption)}`
          );
          toast.success("Telegram opened — image downloaded to attach");
          break;
        case "twitter":
          openWindow(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`${shortCaption}\n${url}`)}`);
          toast.success("X opened — attach the downloaded image to your post");
          break;
        case "facebook":
          openWindow(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
          toast.success("Facebook opened with your ayah link");
          break;
        case "linkedin":
          openWindow(
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
          );
          toast.success("LinkedIn opened with your ayah link");
          break;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.error(err);
      toast.error("Share failed — is the API running?");
    }
  };

  const copyLink = async () => {
    try {
      const url = await ensureShareUrl();
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Share link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const download = () => {
    if (!blob) return;
    downloadBlob(blob, `sirat-ayah-${options?.ayahNumber || "verse"}.png`);
    toast.success("Image downloaded");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
        <DialogHeader className="px-5 pt-5 pb-3">
          <DialogTitle className="font-display text-xl">Share ayah</DialogTitle>
        </DialogHeader>

        <div className="px-5 pb-5 space-y-4">
          <div className="rounded-xl overflow-hidden border border-border bg-muted/40 min-h-[180px] flex items-center justify-center">
            {loading || !previewUrl ? (
              <div className="flex flex-col items-center gap-2 text-muted-foreground py-10">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-sm">Creating image…</span>
              </div>
            ) : (
              <img src={previewUrl} alt="Ayah share preview" className="w-full h-auto block" />
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {platforms.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={loading || publishing}
                onClick={() => shareTo(p.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-medium transition-colors disabled:opacity-50 ${p.color}`}
              >
                {p.icon}
                {p.label}
              </button>
            ))}
            {typeof navigator !== "undefined" && !!navigator.share && (
              <button
                type="button"
                disabled={loading || !blob}
                onClick={() => shareTo("native")}
                className="flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
              >
                <Share2 className="w-5 h-5" />
                More
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              disabled={loading || !blob}
              onClick={download}
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              disabled={loading || publishing}
              onClick={copyLink}
            >
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              Copy link
            </Button>
          </div>

          {publishing && (
            <p className="text-[11px] text-center text-muted-foreground">Preparing share link…</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareAyahDialog;
