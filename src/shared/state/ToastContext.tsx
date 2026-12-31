import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

import { font, radius, space } from '../theme';
import { themedStyles } from '../theme/useTheme';
import { announce } from '../hooks/useAnnounce';

export type ToastAction = { label: string; onPress: () => void };

type ToastContextValue = {
  show: (message: string, action?: ToastAction) => void;
};

// Without a provider (tests, isolated screens) showing a toast is a no-op.
const ToastContext = createContext<ToastContextValue>({ show: () => {} });

class ToastTiming {
  static readonly VISIBLE_MS = 4000;
  /** A toast with a button stays a little longer, so there is time to reach it. */
  static readonly VISIBLE_WITH_ACTION_MS = 6000;
  /** The same message again this soon is one event, such as several saves failing at once. */
  static readonly REPEAT_MS = 1000;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const s = useStyles();
  const [toast, setToast] = useState<{
    message: string;
    action?: ToastAction;
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const spoken = useRef({ message: '', at: 0 });

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback((message: string, action?: ToastAction) => {
    setToast({ message, action });
    // Android reads it from the live region below. Here rather than in an effect, so the same
    // message shown again later is read again.
    const at = Date.now();
    if (
      message !== spoken.current.message ||
      at - spoken.current.at >= ToastTiming.REPEAT_MS
    )
      announce(message);
    spoken.current = { message, at };
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setToast(null),
      action ? ToastTiming.VISIBLE_WITH_ACTION_MS : ToastTiming.VISIBLE_MS,
    );
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        // Its own window on iOS, or a sheet (Settings, Log food) would cover it.
        <FullWindowOverlay>
          <View style={s.wrap} pointerEvents='box-none'>
            <View style={s.toast} accessibilityLiveRegion='polite'>
              <Text style={s.text}>{toast.message}</Text>
              {toast.action ? (
                <Pressable
                  onPress={() => {
                    toast.action?.onPress();
                    hide();
                  }}
                  hitSlop={8}
                  accessibilityRole='button'
                  accessibilityLabel={toast.action.label}
                >
                  <Text style={s.action}>{toast.action.label}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </FullWindowOverlay>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 96,
      alignItems: 'center',
      paddingHorizontal: space.lg,
    },
    toast: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      backgroundColor: colors.bubble,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.bubbleBorder,
      borderRadius: radius.lg,
      paddingHorizontal: space.md,
      paddingVertical: 10,
    },
    text: { fontFamily: font.medium, fontSize: 13, color: colors.onBubble },
    action: { fontFamily: font.semibold, fontSize: 13, color: colors.sun },
  }),
);
