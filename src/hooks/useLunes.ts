"use client";

import { useEffect, useState } from "react";
import { getBalance, subscribeToLunes } from "@/lib/lunesStore";

export function useLunes() {
  const [balance, setBalance] = useState(getBalance());

  useEffect(() => {
    return subscribeToLunes(setBalance);
  }, []);

  return balance;
}
