interface BookingButtonProps {
  freeSeats: number;
}

export default function BookingButton({ freeSeats }: BookingButtonProps) {
  return (
    <button
      type="submit"
      data-free-seats={freeSeats}
      className="rounded-control bg-primary px-6 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
    >
      Записаться на занятие
    </button>
  );
}
