import {Loader2} from 'lucide-react';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '../ui/dialog';

type OperationDialogProps = {
  open: boolean;
  title: string;
  description?: string;
};

export default function OperationDialog({open, title, description = 'Esto puede tardar unos segundos.'}: OperationDialogProps) {
  return <Dialog open={open} onOpenChange={() => {}}>
    <DialogContent
      overlayClassName="bg-slate-950/55 backdrop-blur-[2px]"
      aria-describedby="operation-status-description"
      onEscapeKeyDown={event => event.preventDefault()}
      onPointerDownOutside={event => event.preventDefault()}
      className="max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl [&>button]:hidden"
    >
      <DialogHeader className="items-center text-center sm:text-center">
        <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </span>
        <DialogTitle className="text-lg font-bold text-slate-900">{title}</DialogTitle>
        <DialogDescription id="operation-status-description" className="text-slate-600">{description}</DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>;
}
