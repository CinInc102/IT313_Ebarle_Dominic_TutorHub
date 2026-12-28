import { supabase } from '../../services/supabase';

import {
  fetchBookings,
  createBooking,
  checkInBooking,
} from '../../services/bookingsApi';

jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
    rpc: jest.fn(),
  },
}));

const mockGetUser = supabase.auth.getUser as jest.Mock;
const mockFrom = supabase.from as jest.Mock;
const mockRpc = supabase.rpc as jest.Mock;

const mockBooking = {
  id: 1,
  user_id: 'user-123',
  session_id: 10,
  student_id: '2025-0001',
  topic: 'Arrays',
  checked_in: false,
  created_at: '2026-12-28T08:00:00Z',
};

const mockSession = {
  id: 10,
  subject: 'Data Structures',
  tutor: 'Test Tutor',
  category: 'Programming',
  description: 'Test session',
  day: 'Monday',
  start_time: '09:00',
  end_time: '10:00',
  room: 'Room 1',
  lat: 0,
  lng: 0,
  seats: 5,
  color: '#000000',
  created_at: '2026-12-28T08:00:00Z',
};

const createBuilder = () => {
  const builder: any = {};

  builder.select = jest.fn().mockReturnValue(builder);
  builder.eq = jest.fn().mockReturnValue(builder);
  builder.in = jest.fn().mockReturnValue(builder);
  builder.order = jest.fn().mockReturnValue(builder);
  builder.update = jest.fn().mockReturnValue(builder);
  builder.single = jest.fn();

  return builder;
};

describe('bookingsApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockGetUser.mockResolvedValue({
      data: { user: { id: 'user-123' } },
      error: null,
    });
  });

  describe('fetchBookings', () => {
    it('fetches bookings ordered by creation date', async () => {
      const builder = createBuilder();

      builder.order.mockResolvedValue({
        data: [mockBooking],
        error: null,
      });

      mockFrom.mockReturnValue(builder);

      const result = await fetchBookings();

      expect(mockFrom).toHaveBeenCalledWith('bookings');
      expect(builder.select).toHaveBeenCalledWith('*');
      expect(builder.order).toHaveBeenCalledWith('created_at', {
        ascending: false,
      });
      expect(result).toEqual([mockBooking]);
    });

    it('returns an empty array when no bookings exist', async () => {
      const builder = createBuilder();

      builder.order.mockResolvedValue({
        data: null,
        error: null,
      });

      mockFrom.mockReturnValue(builder);

      await expect(fetchBookings()).resolves.toEqual([]);
    });

    it('throws when fetching bookings fails', async () => {
      const builder = createBuilder();

      builder.order.mockResolvedValue({
        data: null,
        error: { message: 'Database error' },
      });

      mockFrom.mockReturnValue(builder);

      await expect(fetchBookings()).rejects.toThrow('Database error');
    });
  });

  describe('createBooking', () => {
    it('rejects booking when the user is not logged in', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(
        createBooking({
          session_id: 10,
          student_id: '2025-0001',
          topic: 'Arrays',
        }),
      ).rejects.toThrow('You must be logged in to book a session.');

      expect(mockFrom).not.toHaveBeenCalled();
    });

    it('rejects booking when the selected session is not found', async () => {
      const sessionBuilder = createBuilder();

      sessionBuilder.single.mockResolvedValue({
        data: null,
        error: { message: 'Not found' },
      });

      mockFrom.mockReturnValue(sessionBuilder);

      await expect(
        createBooking({
          session_id: 10,
          student_id: '2025-0001',
          topic: 'Arrays',
        }),
      ).rejects.toThrow(
        'The selected tutoring session was not found.',
      );
    });

    it('rejects a duplicate booking', async () => {
      const sessionBuilder = createBuilder();
      const bookingsBuilder = createBuilder();

      sessionBuilder.single.mockResolvedValue({
        data: mockSession,
        error: null,
      });

      bookingsBuilder.eq.mockResolvedValue({
        data: [{ id: 1, session_id: 10 }],
        error: null,
      });

      mockFrom
        .mockReturnValueOnce(sessionBuilder)
        .mockReturnValueOnce(bookingsBuilder);

      await expect(
        createBooking({
          session_id: 10,
          student_id: '2025-0001',
          topic: 'Arrays',
        }),
      ).rejects.toThrow(
        'You have already booked this tutoring session.',
      );

      expect(mockRpc).not.toHaveBeenCalled();
    });

    it('creates a booking successfully when there are no existing bookings', async () => {
      const sessionBuilder = createBuilder();
      const bookingsBuilder = createBuilder();

      sessionBuilder.single.mockResolvedValue({
        data: mockSession,
        error: null,
      });

      bookingsBuilder.eq.mockResolvedValue({
        data: [],
        error: null,
      });

      mockFrom
        .mockReturnValueOnce(sessionBuilder)
        .mockReturnValueOnce(bookingsBuilder);

      mockRpc.mockResolvedValue({
        data: mockBooking,
        error: null,
      });

      const input = {
        session_id: 10,
        student_id: '2025-0001',
        topic: 'Arrays',
      };

      const result = await createBooking(input);

      expect(mockRpc).toHaveBeenCalledWith(
        'reserve_tutoring_session',
        {
          p_session_id: 10,
          p_student_id: '2025-0001',
          p_topic: 'Arrays',
        },
      );

      expect(result).toEqual(mockBooking);
    });

    it('throws when the booking RPC fails', async () => {
      const sessionBuilder = createBuilder();
      const bookingsBuilder = createBuilder();

      sessionBuilder.single.mockResolvedValue({
        data: mockSession,
        error: null,
      });

      bookingsBuilder.eq.mockResolvedValue({
        data: [],
        error: null,
      });

      mockFrom
        .mockReturnValueOnce(sessionBuilder)
        .mockReturnValueOnce(bookingsBuilder);

      mockRpc.mockResolvedValue({
        data: null,
        error: { message: 'Booking failed' },
      });

      await expect(
        createBooking({
          session_id: 10,
          student_id: '2025-0001',
          topic: 'Arrays',
        }),
      ).rejects.toThrow('Booking failed');
    });
  });

  describe('checkInBooking', () => {
    it('checks in the authenticated user booking', async () => {
      const builder = createBuilder();

      builder.single.mockResolvedValue({
        data: { ...mockBooking, checked_in: true },
        error: null,
      });

      mockFrom.mockReturnValue(builder);

      const result = await checkInBooking(1);

      expect(mockFrom).toHaveBeenCalledWith('bookings');
      expect(builder.update).toHaveBeenCalledWith({
        checked_in: true,
      });
      expect(builder.eq).toHaveBeenNthCalledWith(1, 'id', 1);
      expect(builder.eq).toHaveBeenNthCalledWith(
        2,
        'user_id',
        'user-123',
      );
      expect(result.checked_in).toBe(true);
    });

    it('rejects check-in when the user is not logged in', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(checkInBooking(1)).rejects.toThrow(
        'You must be logged in to check in.',
      );

      expect(mockFrom).not.toHaveBeenCalled();
    });

    it('throws when the booking check-in fails', async () => {
      const builder = createBuilder();

      builder.single.mockResolvedValue({
        data: null,
        error: { message: 'Check-in failed' },
      });

      mockFrom.mockReturnValue(builder);

      await expect(checkInBooking(1)).rejects.toThrow(
        'Check-in failed',
      );
    });
  });
});
