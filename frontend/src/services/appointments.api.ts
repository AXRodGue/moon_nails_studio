const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export const AppointmentsApi = {
  // Consultar bloques disponibles por fecha, estilista y servicio
  async getAvailableSlots(specialistId: string, serviceId: string, date: string): Promise<string[]> {
    const params = new URLSearchParams({ specialistId, serviceId, date });
    const res = await fetch(`${API_URL}/appointments/availability?${params.toString()}`, {
      cache: 'no-store', // Siempre traer disponibilidad actualizada en tiempo real
    });

    if (!res.ok) throw new Error('Error consultando horarios disponibles');
    const data = await res.json();
    return data.availableSlots;
  },

  // Crear nueva reserva
  async createAppointment(payload: {
    clientId: string;
    specialistId: string;
    serviceId: string;
    startTimeIso: string;
    promoCode?: string;
  }) {
    const res = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 409) {
      throw new Error('Este horario acaba de ser reservado por otra clienta. Elige otro bloque.');
    }
    if (!res.ok) throw new Error('No se pudo confirmar la cita');
    return res.json();
  },

  // Cancelar cita mediante token único
  async cancelAppointment(token: string, reason?: string) {
    const res = await fetch(`${API_URL}/appointments/manage/${token}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'No es posible cancelar esta cita.');
    }
    return res.json();
  },
};
