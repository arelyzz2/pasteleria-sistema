package com.pasteleria.generic;

import java.util.ArrayList;
import java.util.List;

public class ResponseGeneric<T> {
    private String type;
    private List<String> listMessage = new ArrayList<>();
    private T data;

    public ResponseGeneric() {
    }

    public ResponseGeneric(String type, String message, T data) {
        this.type = type;
        this.listMessage.add(message);
        this.data = data;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public List<String> getListMessage() {
        return listMessage;
    }

    public void setListMessage(List<String> listMessage) {
        this.listMessage = listMessage;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }
}