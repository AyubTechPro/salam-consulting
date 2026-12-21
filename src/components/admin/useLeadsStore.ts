'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { Lead, LeadNote } from '@/lib/crm';

export interface CrmFeedback {
  type: 'success' | 'error';
  message: string;
}

export function useLeadsStore(initialLeads: Lead[]) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [isDeletingLead, setIsDeletingLead] = useState(false);
  const [feedback, setFeedback] = useState<CrmFeedback | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushFeedback = useCallback((next: CrmFeedback | null) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setFeedback(next);
    if (next) {
      timerRef.current = setTimeout(() => {
        setFeedback(null);
      }, 4500);
    }
  }, []);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const updateLeadStatus = useCallback(
    async (
      id: string,
      newStatus: string,
      messages: { success: string; errorPrefix: string }
    ): Promise<boolean> => {
      let previousStatus: string | null = null;
      setLeads((prev) => {
        const target = prev.find((l) => l.id === id);
        if (!target || target.status === newStatus) {
          return prev;
        }
        previousStatus = target.status;
        return prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l));
      });

      if (previousStatus === null) {
        return true;
      }

      const rollbackStatus = previousStatus;
      setUpdatingStatusId(id);

      try {
        const res = await fetch('/api/admin/leads', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, status: newStatus }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => null);
          throw new Error(errorData?.error || messages.errorPrefix);
        }

        pushFeedback({ type: 'success', message: messages.success });
        return true;
      } catch (err: unknown) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === id ? { ...l, status: rollbackStatus } : l
          )
        );
        const detail =
          err instanceof Error && err.message
            ? err.message
            : messages.errorPrefix;
        pushFeedback({ type: 'error', message: detail });
        return false;
      } finally {
        setUpdatingStatusId(null);
      }
    },
    [pushFeedback]
  );

  const updateLeadName = useCallback(
    async (
      id: string,
      rawName: string,
      messages: { success: string; errorPrefix: string }
    ): Promise<boolean> => {
      const updatedName = rawName.trim();
      if (!updatedName) return false;

      let previousName: string | null = null;
      setLeads((prev) => {
        const target = prev.find((l) => l.id === id);
        if (!target || target.name === updatedName) {
          return prev;
        }
        previousName = target.name;
        return prev.map((l) =>
          l.id === id ? { ...l, name: updatedName } : l
        );
      });

      if (previousName === null) {
        return true;
      }

      const rollbackName = previousName;
      setIsUpdatingName(true);

      try {
        const res = await fetch('/api/admin/leads', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, name: updatedName }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => null);
          throw new Error(errorData?.error || messages.errorPrefix);
        }

        pushFeedback({ type: 'success', message: messages.success });
        return true;
      } catch (err: unknown) {
        setLeads((prev) =>
          prev.map((l) => (l.id === id ? { ...l, name: rollbackName } : l))
        );
        const detail =
          err instanceof Error && err.message
            ? err.message
            : messages.errorPrefix;
        pushFeedback({ type: 'error', message: detail });
        return false;
      } finally {
        setIsUpdatingName(false);
      }
    },
    [pushFeedback]
  );

  const addLeadNote = useCallback(
    async (
      id: string,
      rawText: string,
      messages: { success: string; errorPrefix: string }
    ): Promise<boolean> => {
      const text = rawText.trim();
      if (!text) return false;

      setIsSubmittingNote(true);
      try {
        const res = await fetch('/api/admin/leads/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, text }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => null);
          throw new Error(errorData?.error || messages.errorPrefix);
        }

        const payload = (await res.json()) as { note: LeadNote };
        setLeads((prev) =>
          prev.map((l) =>
            l.id === id
              ? { ...l, notes: [...(l.notes ?? []), payload.note] }
              : l
          )
        );
        pushFeedback({ type: 'success', message: messages.success });
        return true;
      } catch (err: unknown) {
        const detail =
          err instanceof Error && err.message
            ? err.message
            : messages.errorPrefix;
        pushFeedback({ type: 'error', message: detail });
        return false;
      } finally {
        setIsSubmittingNote(false);
      }
    },
    [pushFeedback]
  );

  const deleteLead = useCallback(
    async (
      id: string,
      messages: { success: string; errorPrefix: string }
    ): Promise<boolean> => {
      setIsDeletingLead(true);
      try {
        const res = await fetch(
          `/api/admin/leads?id=${encodeURIComponent(id)}`,
          { method: 'DELETE' }
        );

        if (!res.ok) {
          const errorData = await res.json().catch(() => null);
          throw new Error(errorData?.error || messages.errorPrefix);
        }

        setLeads((prev) => prev.filter((l) => l.id !== id));
        setSelectedLeadId((prev) => (prev === id ? null : prev));
        pushFeedback({ type: 'success', message: messages.success });
        return true;
      } catch (err: unknown) {
        const detail =
          err instanceof Error && err.message
            ? err.message
            : messages.errorPrefix;
        pushFeedback({ type: 'error', message: detail });
        return false;
      } finally {
        setIsDeletingLead(false);
      }
    },
    [pushFeedback]
  );

  return {
    leads,
    selectedLead,
    selectedLeadId,
    setSelectedLeadId,
    updatingStatusId,
    isUpdatingName,
    isSubmittingNote,
    isDeletingLead,
    feedback,
    clearFeedback: () => pushFeedback(null),
    updateLeadStatus,
    updateLeadName,
    addLeadNote,
    deleteLead,
  };
}
