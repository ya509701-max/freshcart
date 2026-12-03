import { useEffect, useState } from "react";
import { getErrorMessage } from "../services/api";

/** Runs `fetcher` whenever `deps` change and tracks loading / error state. */
export default function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: "" }));
    fetcher()
      .then((data) => !cancelled && setState({ data, loading: false, error: "" }))
      .catch(
        (err) =>
          !cancelled &&
          setState({ data: null, loading: false, error: getErrorMessage(err) })
      );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
