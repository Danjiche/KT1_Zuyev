interface BookingButtonProps {
  freeSeats: number;
}

export default function BookingButton({ freeSeats }: BookingButtonProps) {
  const isFull = freeSeats <= 0;

  return (
    <button
      type="submit"
      disabled={isFull}
      className="rounded-control bg-primary px-6 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isFull ? "Мест нет" : "Записаться на занятие"}
    </button>
  );
}
