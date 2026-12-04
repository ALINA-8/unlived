import {
  useState,
  useRef,
  useEffect,
  useCallback
} from "react";

import {
  generateProgressively
} from "./progressiveGeneration";

const IDS = ["A", "B", "C"];

function initialSlots(count = 3) {
  return IDS.slice(0, count).map(id => ({
    id,
    status: "waiting",
    life: null,
    photosReady: false,
    error: null,
    duration: null
  }));
}

export default function useProgressiveLives() {
  const [slots, setSlots] = useState(
    initialSlots
  );

  const [running, setRunning] =
    useState(false);

  const [error, setError] =
    useState("");

  const [selectedId, setSelectedId] =
    useState(null);

  const [duration, setDuration] =
    useState(null);

  const controllerRef = useRef(null);

  const generationRef = useRef(0);

  const runningRef = useRef(false);

  function updateSlot(id, patch) {
    setSlots(previous =>
      previous.map(slot =>
        slot.id === id
          ? { ...slot, ...patch }
          : slot
      )
    );
  }

  const cancel = useCallback(() => {
    generationRef.current += 1;

    controllerRef.current?.abort();

    controllerRef.current = null;

    runningRef.current = false;

    setRunning(false);

    setSlots(previous =>
      previous.map(slot => ({
        ...slot,

        status: slot.life
          ? "ready"
          : "cancelled"
      }))
    );
  }, []);

  useEffect(() => {
    return () => {
      generationRef.current += 1;

      controllerRef.current?.abort();
    };
  }, []);

  async function generate(input) {
    if (runningRef.current) {
      return null;
    }

    runningRef.current = true;

    const generationId =
      ++generationRef.current;

    const controller =
      new AbortController();

    controllerRef.current = controller;

    const isCurrent = () =>
      generationRef.current ===
      generationId;

    const count = input.explorationMode === "explore"
      ? (Number(input.lifeCount) === 2 ? 2 : 1)
      : (Number(input.lifeCount) === 3 ? 3 : 2);

    setSlots(initialSlots(count));

    setSelectedId(null);

    setError("");

    setDuration(null);

    setRunning(true);

    try {
      const result =
        await generateProgressively(
          input,
          {
            signal: controller.signal,

            onStatus(event) {
              if (!isCurrent()) return;

              updateSlot(event.id, {
                status: event.stage
              });
            },

            onLifeReady(life, event) {
              if (!isCurrent()) return;

              updateSlot(life.id, {
                life,
                status: "photos",
                photosReady: false,
                duration: event.duration,
                error: null
              });
            },

            onLifeUpdated(life) {
              if (!isCurrent()) return;

              updateSlot(life.id, {
                life,
                status: "ready",
                photosReady: true,
                error: null
              });
            },

            onLifeError(event) {
              if (!isCurrent()) return;

              updateSlot(event.id, {
                status: "error",
                error: event.message
              });
            },

            onPhotoError(event) {
              if (!isCurrent()) return;

              updateSlot(event.id, {
                status: "ready",
                photosReady: false,
                error:
                  "Some photos could not be loaded."
              });
            },

            onComplete(event) {
              if (!isCurrent()) return;

              setDuration(event.duration);

              setSlots(previous =>
                previous.map(slot => ({
                  ...slot,

                  status: slot.life
                    ? "ready"
                    : slot.status
                }))
              );

              if (!event.success) {
                setError(
                  "No lives could be generated."
                );
              }
            }
          }
        );

      return isCurrent()
        ? result
        : null;

    } catch (err) {
      if (
        isCurrent() &&
        err.name !== "AbortError"
      ) {
        setError(err.message);

        setSlots(previous =>
          previous.map(slot => ({
            ...slot,

            status: slot.life
              ? "ready"
              : "error"
          }))
        );
      }

      return null;

    } finally {
      if (isCurrent()) {
        runningRef.current = false;

        controllerRef.current = null;

        setRunning(false);
      }
    }
  }

  function restore(lives) {
    cancel();

    setError("");

    setSelectedId(null);

    setDuration(null);

    setSlots(
      IDS.filter(id => lives.some(life => life.id === id)).map(id => {
        const life = lives.find(
          item => item.id === id
        );

        return {
          id,

          life: life || null,

          status: life
            ? "ready"
            : "waiting",

          photosReady: Boolean(life),

          error: null,

          duration: null
        };
      })
    );
  }

  const lives = slots
    .map(slot => slot.life)
    .filter(Boolean);

  const selectedLife =
    lives.find(
      life => life.id === selectedId
    ) || null;

  const readyCount = lives.length;

  const photosReadyCount =
    slots.filter(
      slot => slot.photosReady
    ).length;

  return {
    slots,
    lives,
    running,
    error,
    duration,

    readyCount,
    photosReadyCount,

    selectedId,
    selectedLife,
    setSelectedId,

    generate,
    cancel,
    restore
  };
}