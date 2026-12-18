export function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-primary text-on-primary py-xs px-sm md:px-md text-center">
      <p className="font-label text-label-sm flex items-center justify-center gap-1.5 md:gap-2">
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">local_shipping</span>
        <span>{text}</span>
      </p>
    </div>
  );
}
