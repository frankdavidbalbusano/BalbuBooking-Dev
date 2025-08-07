import { useState, useCallback } from "react";

type ActionStatus = 'loading' | 'success' | 'error';

interface ActionState {
  isVisible: boolean;
  message: string;
  status: ActionStatus;
}

export function useActionLoader() {
  const [state, setState] = useState<ActionState>({
    isVisible: false,
    message: '',
    status: 'loading'
  });

  const showLoader = useCallback((message: string) => {
    setState({
      isVisible: true,
      message,
      status: 'loading'
    });
  }, []);

  const showSuccess = useCallback((message: string) => {
    setState({
      isVisible: true,
      message,
      status: 'success'
    });
  }, []);

  const showError = useCallback((message: string) => {
    setState({
      isVisible: true,
      message,
      status: 'error'
    });
  }, []);

  const hide = useCallback(() => {
    setState(prev => ({
      ...prev,
      isVisible: false
    }));
  }, []);

  const executeAction = useCallback(async <T>(
    action: () => Promise<T>,
    messages: {
      loading: string;
      success: string;
      error?: string;
    }
  ): Promise<T | null> => {
    try {
      showLoader(messages.loading);
      const result = await action();
      showSuccess(messages.success);
      return result;
    } catch (error) {
      console.error("Action failed:", error);
      const errorMessage = messages.error || "Ha ocurrido un error";
      showError(errorMessage);
      return null;
    }
  }, [showLoader, showSuccess, showError]);

  return {
    ...state,
    showLoader,
    showSuccess,
    showError,
    hide,
    executeAction
  };
}