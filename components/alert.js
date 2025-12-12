import Swal from "sweetalert2";

export function ErrorAlert(data) {
  Swal.fire({
    position: "top-end",
    icon: "error",
    title: data,
    toast: true,
    showConfirmButton: false,
    timer: 3500,
  });
}

export function SuccessAlert(data) {
  Swal.fire({
    position: "top-end",
    icon: "success",
    title: data,
    toast: true,
    showConfirmButton: false,
    timer: 3500,
  });
}
