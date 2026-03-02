export default function FullScreenVHS() {
    return (
        <div className="fixed inset-0 w-full h-full pointer-events-none z-50 mix-blend-overlay opacity-20">
            <video
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
            >
                <source src="/effect/VHS2.mp4" type="video/mp4" />
            </video>
        </div>
    );
}
