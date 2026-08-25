import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import type { Socket } from "socket.io-client";
import { Button } from "./ui/Button";
import { Card } from "./ui/primitives";
import { usePracticeSocket } from "./PracticeSocketProvider";

interface VoiceCallProps {
  connectionId: string;
  sessionId: string;
  userId: string;
  partnerName: string;
  isInitiator: boolean;
  endsAt: string;
  onEnd: () => void;
}

type SignalData =
  | {
      type: "offer" | "answer";
      sdp: string;
    }
  | {
      type: "candidate";
      candidate: RTCIceCandidateInit;
    };

export function VoiceCall({
  connectionId,
  sessionId,
  userId,
  partnerName,
  isInitiator,
  endsAt,
  onEnd,
}: VoiceCallProps) {
  const appSocket = usePracticeSocket();
  const audioRef = useRef<HTMLAudioElement>(null);
  const peerRef =
    useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const streamRef =
    useRef<MediaStream | null>(null);
  const remoteDescriptionSetRef =
    useRef(false);
  const pendingCandidatesRef =
    useRef<RTCIceCandidateInit[]>([]);
  const hasEndedRef = useRef(false);

  const [muted, setMuted] = useState(false);
  const [remaining, setRemaining] = useState(300);
  const [callState, setCallState] = useState<
    "connecting" | "connected" | "error"
  >("connecting");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!appSocket) return;

    let disposed = false;

    const socket = appSocket;

    socketRef.current = socket;

    const peer = new RTCPeerConnection({
      iceServers: [
        {
          urls: "stun:stun.l.google.com:19302",
        },
      ],
    });

    peerRef.current = peer;

    async function setup() {
      try {
        const stream =
          await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: false,
          });

        if (disposed) {
          stream.getTracks().forEach((track) =>
            track.stop()
          );
          return;
        }

        streamRef.current = stream;

        stream.getTracks().forEach((track) => {
          peer.addTrack(track, stream);
        });

        peer.ontrack = (event) => {
          const remoteStream = event.streams[0];

          if (audioRef.current) {
            audioRef.current.srcObject =
              remoteStream;
          }

          setCallState("connected");
        };

        peer.onicecandidate = (event) => {
          if (!event.candidate) return;

          socket.emit("practice:signal", {
            connectionId,
            data: {
              type: "candidate",
              candidate: event.candidate.toJSON(),
            },
          });
        };

        socket.on("practice:ready", async () => {
          if (!isInitiator) return;

          try {
            const offer = await peer.createOffer();

            await peer.setLocalDescription(offer);

            socket.emit("practice:signal", {
              connectionId,
              data: {
                type: "offer",
                sdp: offer.sdp ?? "",
              },
            });
          } catch {
            setError("Could not start the voice call.");
            setCallState("error");
          }
        });

        socket.on(
          "practice:signal",
          async (data: SignalData) => {
            try {
              if (data.type === "offer") {
                await peer.setRemoteDescription({
                  type: "offer",
                  sdp: data.sdp,
                });

                remoteDescriptionSetRef.current =
                  true;

                for (const candidate of
                  pendingCandidatesRef.current) {
                  await peer.addIceCandidate(
                    candidate
                  );
                }

                pendingCandidatesRef.current = [];

                const answer =
                  await peer.createAnswer();

                await peer.setLocalDescription(
                  answer
                );

                socket.emit("practice:signal", {
                  connectionId,
                  data: {
                    type: "answer",
                    sdp: answer.sdp ?? "",
                  },
                });
              }

              if (data.type === "answer") {
                await peer.setRemoteDescription({
                  type: "answer",
                  sdp: data.sdp,
                });

                remoteDescriptionSetRef.current =
                  true;

                for (const candidate of
                  pendingCandidatesRef.current) {
                  await peer.addIceCandidate(
                    candidate
                  );
                }

                pendingCandidatesRef.current = [];
              }

              if (data.type === "candidate") {
                if (
                  remoteDescriptionSetRef.current
                ) {
                  await peer.addIceCandidate(
                    data.candidate
                  );
                } else {
                  pendingCandidatesRef.current.push(
                    data.candidate
                  );
                }
              }
            } catch {
              setError(
                "The voice connection could not be established."
              );
              setCallState("error");
            }
          }
        );

        const joinPractice = () => {
          socket.emit("practice:join", { connectionId, userId });
        };

        // Socket.IO can connect while the microphone permission prompt is
        // open. Join only after the peer is ready, otherwise that connect
        // event would be missed and neither side would ever negotiate.
        if (socket.connected) {
          joinPractice();
        } else {
          socket.once("connect", joinPractice);
        }
      } catch {
        setError(
          "Microphone access is required to start the voice call."
        );
        setCallState("error");
      }
    }

    void setup();

    return () => {
      disposed = true;

      socket.emit("practice:leave", {
        connectionId,
      });

      socket.off("practice:ready");
      socket.off("practice:signal");

      peer.close();

      streamRef.current
        ?.getTracks()
        .forEach((track) => track.stop());

      peerRef.current = null;
      socketRef.current = null;
      streamRef.current = null;
    };
  }, [appSocket, connectionId, sessionId, userId, isInitiator]);

  useEffect(() => {
    function updateTimer() {
      const end = new Date(endsAt).getTime();
      const now = Date.now();

      const seconds = Math.max(
        0,
        Math.ceil((end - now) / 1000)
      );

      setRemaining(seconds);

      if (seconds === 0) {
        if (!hasEndedRef.current) {
          hasEndedRef.current = true;
          onEnd();
        }
      }
    }

    updateTimer();

    const timer = window.setInterval(
      updateTimer,
      1000
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [endsAt, onEnd]);

  function toggleMute() {
    const nextMuted = !muted;

    streamRef.current
      ?.getAudioTracks()
      .forEach((track) => {
        track.enabled = !nextMuted;
      });

    setMuted(nextMuted);
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <Card className="overflow-hidden">
      <div className="bg-nav px-6 py-8 text-center text-white sm:px-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
          <Mic className="h-7 w-7" />
        </div>

        <h2 className="mt-4 font-heading text-xl font-semibold">
          Practice with {partnerName}
        </h2>

        <p className="mt-1 text-sm text-white/60">
          {callState === "connected"
            ? "Voice call connected"
            : "Connecting voice call..."}
        </p>

        <div className="mt-6 text-4xl font-bold tabular-nums">
          {minutes}:{String(seconds).padStart(2, "0")}
        </div>
      </div>

      <div className="px-6 py-5 sm:px-8">
        {error && (
          <p className="mb-4 text-center text-sm text-error">
            {error}
          </p>
        )}

        <audio
          ref={audioRef}
          autoPlay
          className="hidden"
        />

        <div className="flex justify-center gap-3">
          <Button
            variant="secondary"
            onClick={toggleMute}
          >
            {muted ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
            {muted ? "Unmute" : "Mute"}
          </Button>

          <Button
            variant="danger"
            onClick={onEnd}
          >
            <PhoneOff className="h-4 w-4" />
            End Practice
          </Button>
        </div>
      </div>
    </Card>
  );
}
