"use client";

import type { PaddleEnvironment } from "@/lib/billing/paddle";

type PaddleEvent = {
  name?: string;
  data?: Record<string, unknown>;
};

type PaddleGlobal = {
  Environment: {
    set: (environment: PaddleEnvironment) => void;
  };
  Initialize: (options: {
    token: string;
    eventCallback?: (event: PaddleEvent) => void;
    pwCustomer?: {
      id: string;
    };
  }) => void;
  Update?: (options: {
    eventCallback?: (event: PaddleEvent) => void;
    pwCustomer?: {
      id: string;
    };
  }) => void;
  Checkout: {
    open: (options: {
      items: Array<{
        priceId: string;
        quantity: number;
      }>;
      customer?: {
        email?: string;
      };
      customData?: Record<string, unknown>;
      settings?: Record<string, unknown>;
    }) => void;
  };
};

declare global {
  interface Window {
    Paddle?: PaddleGlobal;
    __linkfolioPaddleInitialized?: boolean;
  }
}

let paddleScriptPromise: Promise<PaddleGlobal> | null = null;

async function loadPaddleScript() {
  if (typeof window === "undefined") {
    throw new Error("Paddle.js can only be loaded in the browser.");
  }

  if (window.Paddle) {
    return window.Paddle;
  }

  if (!paddleScriptPromise) {
    paddleScriptPromise = new Promise<PaddleGlobal>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      script.async = true;
      script.onload = () => {
        if (!window.Paddle) {
          reject(new Error("Paddle.js loaded, but the global API was unavailable."));
          return;
        }

        resolve(window.Paddle);
      };
      script.onerror = () => reject(new Error("Unable to load Paddle.js."));
      document.head.appendChild(script);
    });
  }

  return paddleScriptPromise;
}

export async function initializePaddle(config: {
  clientToken: string;
  environment: PaddleEnvironment;
  customerId?: string | null;
  eventCallback?: (event: PaddleEvent) => void;
}) {
  const paddle = await loadPaddleScript();

  if (config.environment === "sandbox") {
    paddle.Environment.set("sandbox");
  }

  if (!window.__linkfolioPaddleInitialized) {
    paddle.Initialize({
      token: config.clientToken,
      eventCallback: config.eventCallback,
      ...(config.customerId
        ? {
            pwCustomer: {
              id: config.customerId
            }
          }
        : {})
    });
    window.__linkfolioPaddleInitialized = true;
    return paddle;
  }

  if (paddle.Update) {
    paddle.Update({
      eventCallback: config.eventCallback,
      ...(config.customerId
        ? {
            pwCustomer: {
              id: config.customerId
            }
          }
        : {})
    });
  }

  return paddle;
}
