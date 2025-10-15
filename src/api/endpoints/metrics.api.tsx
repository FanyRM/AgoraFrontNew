import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";

export const useMetricAPI = () => {
    const { backendAPIPrivate } = useAxiosPrivateAPI();

    const getMetrics = async (formId: string) => backendAPIPrivate.get(direcciones.metrics + `/${formId}`);

    return {
        getMetrics,
    };
};