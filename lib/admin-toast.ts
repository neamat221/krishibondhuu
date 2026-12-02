import Swal from "sweetalert2";

const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  customClass: {
    popup:
      "!rounded-2xl !border !border-green-100 !bg-white !shadow-xl !px-4 !py-3",
    title: "!text-sm !font-bold !text-green-900",
    icon: "!m-0 !mr-3 !h-7 !w-7",
    timerProgressBar: "!bg-green-700",
  },
});

export function notify(
  title: string,
  icon: "success" | "info" | "warning" | "error" = "success",
) {
  return toast.fire({ icon, title });
}

export async function confirmAction(
  title: string,
  text: string,
  confirmText = "Confirm",
) {
  const result = await Swal.fire({
    icon: "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancel",
    confirmButtonColor: "#176b45",
    cancelButtonColor: "#64748b",
    customClass: {
      popup: "!rounded-2xl",
      confirmButton: "!rounded-full !font-bold",
      cancelButton: "!rounded-full !font-bold",
    },
  });
  return result.isConfirmed;
}
