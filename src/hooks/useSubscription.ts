"use client";

import { useEffect, useState } from "react";
import {
  getSubscription,
  subscribeToStore,
  isPremium,
  daysLeft,
  type Subscription,
} from "@/lib/subscriptionStore";

export function useSubscription() {
  const [sub, setSub] = useState<Subscription>(getSubscription());

  useEffect(() => {
    return subscribeToStore(setSub);
  }, []);

  return {
    subscription: sub,
    isActive: isPremium(),
    planId: sub.planId,
    planName: sub.planName,
    daysLeft: daysLeft(),
  };
}
