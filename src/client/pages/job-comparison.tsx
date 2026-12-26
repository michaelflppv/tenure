import { useState } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion, type Variants } from 'framer-motion';

import { ComparisonTable } from '@/components/job-comparison/ComparisonTable';
import { EmptyBoardDialog } from '@/components/job-comparison/EmptyBoardDialog';
import { EmptyComparisonPanel } from '@/components/job-comparison/EmptyComparisonPanel';
import { RoleSelectionDialog } from '@/components/job-comparison/RoleSelectionDialog';
import { useComparisonDetails } from '@/components/job-comparison/hooks/useComparisonDetails';
import { useKanbanRoles } from '@/components/job-comparison/hooks/useKanbanRoles';
import { useComparisonSelection } from '@/components/job-comparison/hooks/useComparisonSelection';
import { useAuth } from '../hooks/useAuth';
import { useHasCompletedPlanChoice } from '../hooks/useCheckout';
import { usePlanChoiceRedirect } from '../hooks/usePlanChoiceRedirect';

export default function JobComparisonPage() {
  const reduceMotion = useReducedMotion();
  const { user, isLoading } = useAuth();
  const isGuest = !isLoading && !user;
  const { hasCompletedPlanChoice, isLoading: isPlanChoiceLoading } =
    useHasCompletedPlanChoice(!!user);

  /* This route sits outside PrivateRoute (guests can browse a read-only demo),
     so the mandatory plan-choice gate is enforced here instead. Guests (no
     user) are unaffected. */
  usePlanChoiceRedirect(user, hasCompletedPlanChoice, isPlanChoiceLoading);

  const { isBoardLoading, roles } = useKanbanRoles();
  const { removeSelectedRole, saveSelectedRoles, selectedRoleIds } = useComparisonSelection();
  const selectedRoles = useComparisonDetails(roles, selectedRoleIds);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const openAddDialog = () => setIsAddDialogOpen(true);
  const closeAddDialog = () => setIsAddDialogOpen(false);

  const saveDraftSelectedRoles = (draftSelectedRoleIds: string[]) => {
    saveSelectedRoles(draftSelectedRoleIds);
    closeAddDialog();
  };

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <>
      {/* Page wrapper for animation */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 pb-12"
      >
        {/* Guest banner */}
        {isGuest && (
          <motion.div
            variants={item}
            className="border-border bg-sand flex flex-wrap items-center gap-3 rounded-lg border px-4 py-2.5 text-xs text-[#616161]"
          >
            <span>
              You're viewing a read-only demo — sign up to save and compare your tracked roles.
            </span>
            <Link
              to="/register?role=applicant"
              className="font-semibold text-[#121212] underline-offset-2 hover:underline"
            >
              Sign up
            </Link>
            <Link to="/login" className="underline-offset-2 hover:underline">
              Sign in
            </Link>
          </motion.div>
        )}

        {/* Page heading */}
        <motion.div variants={item}>
          <p className="font-display mb-2 text-xs tracking-widest text-[#616161] uppercase">
            [ Compare ]
          </p>
          <h1 className="font-serif text-2xl font-bold text-[#121212]">Compare Roles</h1>
          <p className="mt-1 text-sm text-[#616161]">
            Evaluate key factors side by side to support your career decisions.
          </p>
        </motion.div>

        {/* Main comparison area */}
        <motion.div variants={item} className="w-full">
          {selectedRoles.length > 0 ? (
            <ComparisonTable
              roles={selectedRoles}
              onAddRole={openAddDialog}
              onRemoveRole={removeSelectedRole}
            />
          ) : (
            <EmptyComparisonPanel onAddRole={openAddDialog} />
          )}
        </motion.div>
      </motion.div>

      {/* Dialog: Kanban without roles */}
      {isAddDialogOpen && !isBoardLoading && roles.length === 0 && (
        <EmptyBoardDialog onClose={closeAddDialog} />
      )}

      {/* Dialog: Kanban with roles */}
      {isAddDialogOpen && !isBoardLoading && roles.length > 0 && (
        <RoleSelectionDialog
          roles={roles}
          selectedRoleIds={selectedRoleIds}
          onClose={closeAddDialog}
          onDone={saveDraftSelectedRoles}
        />
      )}
    </>
  );
}
