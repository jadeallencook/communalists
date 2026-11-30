import { ShieldIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/atoms/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/atoms/dialog';

export interface MakeUnclaimedDialogProps {
    orgId: string;
    name: string;
    handle: string;
    locale: string;
    /** makeUnclaimedAction, passed in by the container. */
    formAction: (formData: FormData) => void | Promise<void>;
}

/**
 * Super users who own an organization and are its only member: hand it to
 * the team as unclaimed, after a confirmation.
 */
export function MakeUnclaimedDialog({
    orgId,
    name,
    handle,
    locale,
    formAction,
}: MakeUnclaimedDialogProps) {
    const t = useTranslations('Unclaimed');
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <ShieldIcon aria-hidden />
                    {t('makeUnclaimed')}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form action={formAction} className="contents">
                    <input type="hidden" name="orgId" value={orgId} />
                    <input type="hidden" name="handle" value={handle} />
                    <input type="hidden" name="locale" value={locale} />
                    <DialogHeader>
                        <DialogTitle>
                            {t('makeUnclaimedTitle', { name })}
                        </DialogTitle>
                        <DialogDescription>
                            {t('makeUnclaimedBody')}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                {t('keepOwner')}
                            </Button>
                        </DialogClose>
                        <Button type="submit">
                            {t('makeUnclaimedConfirm')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
